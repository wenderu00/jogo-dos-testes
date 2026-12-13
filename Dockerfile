# Página estática (index.html) servida por nginx. Não há build: o arquivo vai como está.
FROM nginx:stable-alpine-slim
# O workflow docker-vps.yml (wenderu00/workflows) sempre manda estes build args, pensados para o
# Next. Aqui não fazem nada; declarados só para o build não avisar que sobraram.
ARG NODE_VERSION
ARG NEXT_PUBLIC_BASE_PATH
# Tira as páginas padrão da imagem (index.html e 50x.html): só o jogo fica servido.
RUN rm -rf /usr/share/nginx/html/*
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/csp.conf /etc/nginx/snippets/csp.conf
COPY index.html /usr/share/nginx/html/index.html
# .gz ao lado do HTML, servido pelo gzip_static do nginx.
RUN gzip -9 -k /usr/share/nginx/html/index.html
