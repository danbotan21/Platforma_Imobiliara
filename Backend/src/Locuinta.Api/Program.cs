using System.Text.Json.Serialization;
using Locuinta.Application;
using Locuinta.Infrastructure;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

// Straturile proiectului (fiecare își înregistrează singur serviciile)
builder.Services
    .AddApplication()
    .AddInfrastructure(builder.Configuration);

// Web API
// Enum-urile circulă în JSON ca text ("Rent"), nu ca număr (0).
builder.Services.AddControllers()
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter(allowIntegerValues: false)));
builder.Services.AddProblemDetails();
builder.Services.AddOpenApi();
builder.Services.AddHealthChecks();

// Frontend-ul (Vite pe 5173) are voie să apeleze API-ul; originile sunt în appsettings.
builder.Services.AddCors(options => options.AddPolicy("Frontend", policy => policy
    .WithOrigins(builder.Configuration.GetSection("Cors:Origins").Get<string[]>() ?? [])
    .AllowAnyHeader()
    .AllowAnyMethod()));

var app = builder.Build();

// Excepțiile neprinse devin ProblemDetails 500, fără stack trace la client.
app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi(); // /openapi/v1.json (descrierea API-ului)
    app.MapScalarApiReference(); // /scalar (UI pentru testat endpoint-urile, ca Swagger/Postman)
}

app.UseHttpsRedirection();
app.UseCors("Frontend");
app.UseAuthorization();

app.MapControllers();
app.MapHealthChecks("/health");

app.Run();
