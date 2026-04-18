FROM mongo:latest

# Copy initialization scripts into the container
# Scripts in this folder are executed in alphabetical order
COPY ./mongo-init.js /docker-entrypoint-initdb.d/

# (Optional) Copy a custom configuration file
# COPY mongod.conf /etc/mongod.conf

EXPOSE 27017

# If using a custom config file, override the default command
# CMD ["mongod", "--config", "/etc/mongod.conf"]


