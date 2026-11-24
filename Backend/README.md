# Locuința – Backend (ASP.NET Core, .NET 10)

## Proiecte și legături

```
Locuinta.Api ──► Locuinta.Application ──► Locuinta.Domain
     │                  ▲
     └──► Locuinta.Infrastructure ┘
```

| Proiect | Ce conține | Depinde de |
| --- | --- | --- |
| **Domain** | Entități (`Listing`, `User`...), enum-uri, reguli pure. Fără pachete NuGet. | nimic |
| **Application** | Logica pe feature: servicii, DTO-uri, validare, interfețe (`IAppDbContext`, `IEmailSender`). | Domain |
| **Infrastructure** | Implementările: EF Core + PostgreSQL, configurări tabele, migrații, email, fișiere, JWT. | Application |
| **Api** | Controllere, `Program.cs`, autentificare, CORS. Leagă totul prin DI. | Application, Infrastructure |

Regula: controllerul vorbește doar cu servicii și DTO-uri. Serviciul nu întoarce niciodată entități.

## Unde pui fiecare lucru (exemplu: anunțuri)

```
Domain/Listings/Listing.cs                         entitatea (moștenește BaseEntity)
Domain/Listings/ListingStatus.cs                   enum
Application/Listings/ListingDtos.cs                CreateListingRequest, ListingResponse
Application/Listings/IListingService.cs            interfața
Application/Listings/ListingService.cs             logica (folosește IAppDbContext, întoarce Result<T>)
Infrastructure/Persistence/Configurations/ListingConfiguration.cs   IEntityTypeConfiguration<Listing>
Api/Controllers/ListingsController.cs              moștenește ApiController, apelează IListingService
```

Pentru o entitate nouă mai adaugi:

1. `DbSet<Listing> Listings { get; }` în `IAppDbContext`, plus implementarea în `AppDbContext`.
2. `services.AddScoped<IListingService, ListingService>();` în `Application/DependencyInjection.cs`.

## Fișiere de legătură deja existente

- `Application/Common/Result.cs`: `Result` / `Result<T>` + `Error` (succes sau eroare, fără excepții).
- `Application/Common/Interfaces/IAppDbContext.cs`: singura cale a logicii spre baza de date.
- `Infrastructure/Persistence/AppDbContext.cs`: implementarea EF Core.
- `*/DependencyInjection.cs`: fiecare strat își înregistrează serviciile (`AddApplication`, `AddInfrastructure`).
- `Api/Controllers/ApiController.cs`: transformă `Result` în 200/204 sau ProblemDetails 400/401/403/404/409.

## Rulare

```bash
docker compose up -d                       # din rădăcina repo: pornește PostgreSQL
dotnet build
dotnet run --project src/Locuinta.Api     # http://localhost:5172/health
# testare endpoint-uri (ca Postman/Swagger): http://localhost:5172/scalar
```

- PostgreSQL local: `appsettings.Development.json` (`localhost:5434`, db `locuinta`).
- În producție, conexiunea vine din variabila de mediu `ConnectionStrings__Default`.

Migrații (după prima entitate):

```bash
dotnet tool install --global dotnet-ef
dotnet ef migrations add Initial -p src/Locuinta.Infrastructure -s src/Locuinta.Api -o Persistence/Migrations
dotnet ef database update -p src/Locuinta.Infrastructure -s src/Locuinta.Api
```
