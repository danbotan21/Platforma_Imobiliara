# Locuința, backend (ASP.NET Core, .NET 10)

## Cele patru proiecte

Domain: entitățile (Listing, User etc.), enum-urile și regulile simple. Nu depinde de nimic și nu folosește pachete NuGet.

Application: logica pentru fiecare funcționalitate, adică servicii, DTO-uri, validare și interfețe (de exemplu IAppDbContext). Depinde doar de Domain.

Infrastructure: implementările concrete, adică EF Core cu PostgreSQL, configurarea tabelelor, migrațiile, emailul, fișierele, JWT. Depinde de Application.

Api: controllerele, Program.cs, autentificarea și CORS. Aici se leagă totul prin DI. Depinde de Application și de Infrastructure.

Regula de bază: controllerul lucrează doar cu servicii și DTO-uri. Serviciul nu întoarce niciodată entități.

## Unde pui fiecare fișier (exemplu: anunțuri)

Domain, în folderul Listings:

- Listing.cs, entitatea, moștenește BaseEntity
- ListingStatus.cs, enum-ul pentru stare

Application, în folderul Listings:

- ListingDtos.cs, cu CreateListingRequest și ListingResponse
- IListingService.cs, interfața serviciului
- ListingService.cs, logica; folosește IAppDbContext și întoarce Result

Infrastructure, în folderul Persistence/Configurations:

- ListingConfiguration.cs, configurarea tabelului pentru EF

Api, în folderul Controllers:

- ListingsController.cs, moștenește ApiController și apelează IListingService

Pentru fiecare entitate nouă mai faci doi pași:

1. Adaugi DbSet-ul în IAppDbContext și în AppDbContext.
2. Înregistrezi serviciul în Application/DependencyInjection.cs, cu AddScoped.

## Fișierele care leagă proiectele (există deja)

- Application/Common/Result.cs: spune dacă o operație a reușit sau ce eroare a avut, fără excepții.
- Application/Common/Interfaces/IAppDbContext.cs: singurul drum al logicii spre baza de date.
- Infrastructure/Persistence/AppDbContext.cs: implementarea cu EF Core.
- DependencyInjection.cs, câte unul în Application și în Infrastructure: fiecare proiect își înregistrează serviciile.
- Api/Controllers/ApiController.cs: transformă un Result în răspunsul HTTP potrivit (200, 204, 400, 401, 403, 404 sau 409).

## Cum pornești proiectul

Din folderul principal al proiectului pornești baza de date, apoi API-ul:

```bash
docker compose up -d
dotnet build
dotnet run --project src/Locuinta.Api
```

Apoi deschizi în browser:

- http://localhost:5172/health, ca să vezi că API-ul merge
- http://localhost:5172/scalar, ca să testezi endpoint-urile, ca în Postman

Baza de date locală e setată în appsettings.Development.json (portul 5434, baza locuinta). În producție, conexiunea vine din variabila de mediu ConnectionStrings\_\_Default.

## Migrații (după prima entitate)

Instalezi o singură dată unealta EF:

```bash
dotnet tool install --global dotnet-ef
```

Creezi migrația și o aplici pe baza de date:

```bash
dotnet ef migrations add Initial -p src/Locuinta.Infrastructure -s src/Locuinta.Api -o Persistence/Migrations
dotnet ef database update -p src/Locuinta.Infrastructure -s src/Locuinta.Api
```
