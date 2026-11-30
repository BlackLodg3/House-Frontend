# Frontend for home server

The frontend is shared for all the pages used in the home-server

At the moment this includes:
- The movie list with wheel

## NGINX

At the moment this repository contains also nginx which acts as a reverse proxy, sending the requests at the right service

The urls are these ones:

- `/jellyfin/` proxies to port **8096** (jellyfin)
- `/api/` proxies to port **3000** (api for movies list, authentication and wheel)

## TODO
- splitting movies and authentication services (*maybe?*)
- adding nginx to a new repository which will contain all the "shared" components across different service (like docker-compose)