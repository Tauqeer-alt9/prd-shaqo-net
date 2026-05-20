# Use lightweight official Node.js Alpine image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy dependency definitions
COPY package*.json ./

# Install production dependencies
RUN npm install --omit=dev

# Create uploads directory for marketplace images
RUN mkdir -p /app/uploads/marketplace

# Copy backend source code
COPY . .

# Expose Node.js application port
EXPOSE 5001

# Start the application
CMD ["npm", "start"]
