# Use a Node.js base image for building the frontend
FROM node:20-alpine as builder

# Set the working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Clean and install dependencies
RUN rm -rf node_modules package-lock.json && npm install

# Copy the rest of the frontend code
COPY . .

# Build the React app
RUN npm run build

# --- Production Stage ---
# Use a lightweight web server to serve the static files
FROM nginx:alpine

# Copy the built React app from the builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose port 80
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
