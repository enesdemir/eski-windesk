# Use Node.js image
FROM node:16

# Set the working directory in the container
WORKDIR /usr/src/app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install -f

# Copy the rest of your app's source code
COPY . .

# Expose the application port
EXPOSE 3000

# Start the app
CMD ["node", "server.js"] 