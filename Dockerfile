FROM node:24-alpine

# Tạo thư mục app
WORKDIR /usr/src/app

# Copy package.json trước để tận dụng cache layer
COPY package.json yarn.lock ./

# Cài dependencies, bỏ cache của yarn (1,8 GB) để image nhẹ hơn
RUN yarn install --frozen-lockfile && yarn cache clean

# Copy toàn bộ source code
COPY . .

# Cổng trong container, được ưu tiên hơn PORT trong .env
ENV PORT=3000
ENV NEXT_TELEMETRY_DISABLED=1

# API_URL được ghi vào code lúc build, đổi giá trị thì phải build lại
ARG API_URL
ENV API_URL=${API_URL}

# Build app
RUN yarn build

# Expose port
EXPOSE 3000

# Start app
CMD ["yarn", "start"]
