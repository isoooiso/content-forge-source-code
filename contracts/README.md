Deploy `contract.py` in GenLayer Studio.

Frontend calls:
- generate_content(mode, topic, audience, tone, constraints, seed) -> write
- get_last_result(user) -> view (JSON string)
- save_last_to_gallery() -> write
- get_gallery(limit) -> view (JSON string array)
- get_last_debug(user) -> view

After deployment, set contract address in .env and .env.production.
