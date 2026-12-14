FROM eclipse-temurin:25-jdk AS build
WORKDIR /app
COPY . .
# Windows에서 받으면 gradlew의 줄바꿈이 CRLF일 수 있다
RUN sed -i 's/\r$//' gradlew && sh ./gradlew bootJar --no-daemon

FROM eclipse-temurin:25-jre
RUN useradd --system app && mkdir -p /data/outbox && chown app /data/outbox
WORKDIR /app
COPY --from=build /app/build/libs/*.jar app.jar
USER app
EXPOSE 4000
ENTRYPOINT ["java", "-jar", "app.jar"]
