FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 8080

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["SalesPulse.API/SalesPulse.API.csproj", "SalesPulse.API/"]
RUN dotnet restore "SalesPulse.API/SalesPulse.API.csproj"
COPY . .
WORKDIR "/src/SalesPulse.API"
RUN dotnet build "SalesPulse.API.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "SalesPulse.API.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "SalesPulse.API.dll"]
