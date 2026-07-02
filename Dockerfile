# syntax=docker/dockerfile:1

# ---- Build stage ----
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copy only the project files first so `dotnet restore` is cached across
# builds unless a .csproj actually changes.
COPY src/SnapSend.Api/SnapSend.Api.csproj src/SnapSend.Api/
COPY src/SnapSend.Services/SnapSend.Services.csproj src/SnapSend.Services/
COPY src/SnapSend.Data/SnapSend.Data.csproj src/SnapSend.Data/
COPY src/SnapSend.Domain/SnapSend.Domain.csproj src/SnapSend.Domain/
RUN dotnet restore src/SnapSend.Api/SnapSend.Api.csproj

COPY src/ src/
RUN dotnet publish src/SnapSend.Api/SnapSend.Api.csproj \
    -c Release \
    --no-restore \
    -o /app/publish

# ---- Runtime stage ----
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

# Run as the non-root user already provided by the base image instead of root.
USER app

COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

ENTRYPOINT ["dotnet", "SnapSend.Api.dll"]
