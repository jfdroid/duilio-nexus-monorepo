# Custom Ollama image with curl for healthcheck
FROM ollama/ollama:latest

# Install curl for healthcheck
# Note: We stay as root since Ollama image runs as root by default
RUN apt-get update && \
    apt-get install -y curl && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# Keep the original entrypoint and user
# The Ollama image handles user switching internally
