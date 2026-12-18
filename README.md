# Mango

Run `python server.py` to serve the storefront and `/crm`. To enable CRM, set
`MANGO_CRM_USERNAME` and `MANGO_CRM_PASSWORD` (at least 12 characters) in the
server environment and restart. Use HTTPS outside localhost. No default
credentials are provided. CRM contacts are entered manually and stored in the
local SQLite file `.mango-crm.sqlite3`; preserve and protect it in deployment.
