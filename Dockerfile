FROM node:20-alpine

# Set the working directory
WORKDIR /app

# Copy package files first for caching
COPY package.json package-lock.json* ./

# Install all dependencies (including devDependencies needed for build)
RUN npm install

# Copy the rest of the application source code
COPY . .

# Build the Vite frontend and bundle the Express server
RUN npm run build

# Set environment to production
ENV NODE_ENV=production

# Expose the application port
EXPOSE 3000

# Start the compiled Node server
CMD ["npm", "start"]
