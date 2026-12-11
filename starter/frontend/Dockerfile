FROM node:18.14.2-alpine AS build

WORKDIR /app
COPY package.json ./
RUN npm install --no-audit --no-fund
COPY . .

ARG REACT_APP_MOVIE_API_URL=http://localhost:5000
ENV REACT_APP_MOVIE_API_URL=${REACT_APP_MOVIE_API_URL}
RUN npm run build

FROM node:18.14.2-alpine AS runtime
WORKDIR /app
RUN npm install --global serve@14.2.0 \
    && addgroup -S web \
    && adduser -S web -G web
COPY --from=build /app/build ./build
USER web
EXPOSE 3000
CMD ["serve", "-s", "build", "-l", "3000"]
