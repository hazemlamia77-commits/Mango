import hmac
import os
import secrets
import sqlite3
import time
from html import escape
from http.cookies import SimpleCookie, CookieError
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

ROOT = Path(__file__).resolve().parent
DB = ROOT / '.mango-crm.sqlite3'
USER = os.environ.get('MANGO_CRM_USERNAME', '')
PASSWORD = os.environ.get('MANGO_CRM_PASSWORD', '')
SESSIONS = {}
STAGES = {'new': 'جديد', 'contacted': 'تم التواصل', 'closed': 'مغلق'}

def db():
    conn = sqlite3.connect(DB)
    conn.execute('CREATE TABLE IF NOT EXISTS leads (id INTEGER PRIMARY KEY, name TEXT, contact TEXT, note TEXT, stage TEXT)')
    return conn

class Handler(BaseHTTPRequestHandler):
    def reply(self, body, status=200, mime='text/html; charset=utf-8', **headers):
        self.send_response(status)
        self.send_header('Content-Type', mime)
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        for k, v in headers.items():
            self.send_header(k.replace('_', '-'), v)
        self.end_headers()
        self.wfile.write(body.encode() if isinstance(body, str) else body)

    def page(self, body, status=200):
        self.reply(f'<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mango CRM</title><link rel="stylesheet" href="/style.css?v=3"><main class="wrap crm"><a href="/">← متجر Mango</a><h1>Mango CRM</h1>{body}</main></html>', status)

    def session(self):
        try:
            cookie = SimpleCookie(self.headers.get('Cookie', ''))
            sid = cookie['mango_session'].value if 'mango_session' in cookie else ''
        except CookieError:
            sid = ''
        exp, csrf = SESSIONS.get(sid, (0, ''))
        return (sid, csrf) if exp > time.time() else ('', '')

    def do_GET(self):
        path = urlsplit(self.path).path
        static = {'/': ('index.html','text/html; charset=utf-8'), '/style.css': ('style.css','text/css'), '/app.js': ('app.js','application/javascript'), '/assets/mango.jpg': ('assets/mango.jpg','image/jpeg')}
        if path in static:
            file, mime = static[path]
            return self.reply((ROOT / file).read_bytes(), mime=mime)
        if path != '/crm':
            return self.reply('Not found', 404, 'text/plain')
        sid, csrf = self.session()
        if not sid:
            if not USER or len(PASSWORD) < 12:
                return self.page('<p>دخول الإدارة غير مفعّل. اضبط اسم المستخدم وكلمة المرور على الخادم أولاً.</p>', 503)
            return self.page('<p>دخول الإدارة</p><form method="post" action="/crm/login"><input name="username" aria-label="Username" placeholder="Username" autocomplete="username" required><input name="password" type="password" aria-label="Password" placeholder="Password" autocomplete="current-password" required><button class="primary">دخول</button></form>')
        token = f'<input type="hidden" name="csrf" value="{csrf}">'
        with db() as conn:
            leads = conn.execute('SELECT id,name,contact,note,stage FROM leads ORDER BY id DESC').fetchall()
        cards = ''.join(f'<article><strong>{escape(name)}</strong><p>{escape(contact)}</p><p>{escape(note)}</p><form action="/crm/stage" method="post">{token}<input type="hidden" name="id" value="{i}"><select name="stage" aria-label="الحالة">'+''.join(f'<option value="{k}" {"selected" if k == stage else ""}>{v}</option>' for k,v in STAGES.items())+'</select><button class="secondary">حفظ الحالة</button></form></article>' for i,name,contact,note,stage in leads)
        self.page(f'<form method="post" action="/crm/logout">{token}<button class="secondary">خروج</button></form><h2>إضافة عميل محتمل</h2><form action="/crm/add" method="post">{token}<input name="name" aria-label="الاسم" placeholder="الاسم" maxlength="120" required><input name="contact" aria-label="وسيلة التواصل" placeholder="وسيلة التواصل" maxlength="160" required><input name="note" aria-label="ملاحظات" placeholder="ملاحظات" maxlength="500"><button class="primary">إضافة</button></form><h2>متابعة العملاء ({len(leads)})</h2>{cards or "<p>لا يوجد عملاء مسجلون بعد.</p>"}')

    def do_POST(self):
        size = self.headers.get('Content-Length', '')
        if not size.isdigit() or int(size) > 8192:
            return self.reply('Invalid request', 400)
        data = parse_qs(self.rfile.read(int(size)).decode('utf-8', errors='replace'))
        get = lambda key: data.get(key, [''])[0]
        if self.path == '/crm/login':
            if not USER or len(PASSWORD) < 12:
                return self.page('<p>دخول الإدارة غير مفعّل.</p>', 503)
            # Require same-origin form submissions to prevent login CSRF.
            origin = self.headers.get('Origin', '')
            if self.headers.get('Sec-Fetch-Site') == 'cross-site' or (origin and urlsplit(origin).netloc != self.headers.get('Host')):
                return self.reply('Forbidden', 403)
            if not (hmac.compare_digest(get('username').encode(), USER.encode()) & hmac.compare_digest(get('password').encode(), PASSWORD.encode())):
                time.sleep(0.5)
                return self.page('<p>بيانات الدخول غير صحيحة. <a href="/crm">حاول مجدداً</a></p>', 401)
            now = time.time()
            for old, (exp, _) in list(SESSIONS.items()):
                if exp <= now:
                    SESSIONS.pop(old, None)
            sid = secrets.token_urlsafe(32)
            SESSIONS[sid] = (now + 14400, secrets.token_urlsafe(24))
            secure = '' if self.headers.get('Host', '').split(':')[0] in ('localhost', '127.0.0.1') else '; Secure'
            return self.reply('', 303, Location='/crm', Set_Cookie=f'mango_session={sid}; Path=/crm; HttpOnly; SameSite=Strict; Max-Age=14400{secure}')
        sid, csrf = self.session()
        if not sid or not hmac.compare_digest(get('csrf').encode(), csrf.encode()):
            return self.reply('Forbidden', 403)
        if self.path == '/crm/logout':
            SESSIONS.pop(sid, None)
            return self.reply('', 303, Location='/crm', Set_Cookie='mango_session=; Path=/crm; Max-Age=0; HttpOnly; SameSite=Strict')
        with db() as conn:
            if self.path == '/crm/add' and get('name').strip() and get('contact').strip():
                conn.execute('INSERT INTO leads(name,contact,note,stage) VALUES(?,?,?,?)', (get('name').strip()[:120], get('contact').strip()[:160], get('note')[:500], 'new'))
            elif self.path == '/crm/stage' and get('stage') in STAGES:
                conn.execute('UPDATE leads SET stage=? WHERE id=?', (get('stage'), get('id')))
            else:
                return self.reply('Invalid request', 400)
        self.reply('', 303, Location='/crm')

if __name__ == '__main__':
    ThreadingHTTPServer(('0.0.0.0', int(os.environ.get('PORT', '8000'))), Handler).serve_forever()
