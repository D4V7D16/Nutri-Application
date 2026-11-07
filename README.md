# Nutri-Application
## HU-09 a HU-12 (implementación local de demostración)

- **HU-09:** alta de alimentos con nombre, cantidad numérica, unidad (`g`, `kg`, `ml`, `l`, `unidades`) y categoría. Si no se selecciona otra categoría, se usa `Otros`.
- **HU-10:** inventario agrupado por categoría, búsqueda, edición y eliminación. Los planes guardan una copia de sus comidas, por lo que los cambios posteriores de la despensa no alteran planes ya creados.
- **HU-11:** generación simulada de siete días, con desayuno, almuerzo, dos refrigerios y cena. Antes de generar se comprueba que exista perfil (nombre y correo), al menos una medición y un objetivo activo. El generador toma en cuenta el objetivo, el nivel de actividad, las alergias/intolerancias registradas y alimentos de la despensa.
- **HU-12:** plan vigente e historial de planes anteriores en modo de solo lectura.

La generación es **simulada**: no consume una API externa ni requiere API key. Las calorías son estimadas y el menú es orientativo, no una prescripción nutricional.

### Ejecutar localmente

Desde la carpeta `frontend`:

```bash
npm install
npm run dev
```

Para comprobar el build de producción:

```bash
npm run build
```
