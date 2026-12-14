FROM node:22 AS build
WORKDIR /app
COPY package.json package-lock.json ./
# postinstall의 msw init이 public/을 쓴다. 배포 결과에서는 빌드가 다시 지운다
RUN mkdir public && npm ci
COPY . .
RUN npm run build

FROM nginx:stable-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
