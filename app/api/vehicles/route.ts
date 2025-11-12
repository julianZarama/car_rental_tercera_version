import { queryDb } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const estado = searchParams.get("estado")

    let query =
      "SELECT id, marca, modelo, anio, precio as precio_diario, categoria, transmision, combustible, capacidad, descripcion, estado, creado_en FROM vehiculos"
    const params: any[] = []

    if (estado) {
      query += " WHERE estado = $1"
      params.push(estado)
    } else {
      // If no estado filter, show all available vehicles
      query += " WHERE estado = 'disponible'"
    }

    console.log("[v0] Vehicles query:", query)
    const vehicles = await queryDb(query, params.length > 0 ? params : undefined)
    console.log("[v0] Vehicles returned:", vehicles)

    return Response.json(vehicles || [])
  } catch (error) {
    console.error("[v0] Vehicles fetch error:", error)
    return Response.json({ error: "Failed to fetch vehicles" }, { status: 500 })
  }
}
