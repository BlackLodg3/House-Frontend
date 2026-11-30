# Frontend for home server

The frontend is shared for all the pages used in the home-server

At the moment this includes:
- The movie list with wheel
- The torrent upload portal

## APIs

APIs are divided based on the service they are used for: `api_<service_name>.js`

## NGINX

At the moment this repository contains also nginx which acts as a reverse proxy, sending the requests at the right service

The urls are these ones:

- `/jellyfin/` proxies to port **8096** (jellyfin)
- `/api/cinema/` proxies to port **3000** (api for movies list, wheel and authentication)
- `/api/auth/` proxies to port **3000** (api for movies list, wheel and authentication)
- `/api/upload/` proxies to port **3001** (api for torrent uploads)

## Differences with main branch
- UI for torrent upload
- APIs no more in a single file but diveded based on the service they are used for
- Movie list is no more the main page, now after login the user  can choose which service of the home server to use

## TODO
- splitting movies and authentication services (*maybe?*)
- adding nginx to a new repository which will contain all the "shared" components across different service (like docker-compose)