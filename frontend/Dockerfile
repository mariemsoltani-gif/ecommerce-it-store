# Étape 1 : build Vite (les variables VITE_* sont figées au build)
FROM node:20-alpine AS build
WORKDIR /app
ARG VITE_API_URL
ARG VITE_STRIPE_PUBLISHABLE_KEY
ENV VITE_API_URL=$VITE_API_URL VITE_STRIPE_PUBLISHABLE_KEY=$VITE_STRIPE_PUBLISHABLE_KEY
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Étape 2 : service statique avec fallback SPA
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
