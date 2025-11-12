import { queryDb } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    console.log("[v0] Fetching reservations for userId:", userId)

    if (userId) {
      const reservations = await queryDb(
        `SELECT r.id, r.usuario_id, r.vehiculo_id, r.fecha_recogida, r.fecha_devolucion, 
                r.costo_total, r.metodo_pago, r.estado, r.creado_en,
                v.marca as vehiculo_marca, v.modelo as vehiculo_modelo
         FROM reservas r
         LEFT JOIN vehiculos v ON r.vehiculo_id = v.id
         WHERE r.usuario_id = $1
         ORDER BY r.creado_en DESC`,
        [Number.parseInt(userId)],
      )
      console.log("[v0] User reservations:", reservations)
      return Response.json(reservations || [])
    }

    const reservations = await queryDb(
      `SELECT r.id, r.usuario_id, r.vehiculo_id, r.fecha_recogida, r.fecha_devolucion,
              r.costo_total, r.metodo_pago, r.estado, r.creado_en,
              v.marca as vehiculo_marca, v.modelo as vehiculo_modelo
       FROM reservas r
       LEFT JOIN vehiculos v ON r.vehiculo_id = v.id
       ORDER BY r.creado_en DESC`,
    )
    console.log("[v0] All reservations:", reservations)
    return Response.json(reservations || [])
  } catch (error) {
    console.error("[v0] Reservations fetch error:", error)
    return Response.json({ error: "Failed to fetch reservations" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { user_id, vehicle_id, fecha_recogida, fecha_devolucion, costo_total, estado } = await request.json()

    console.log("[v0] Creating reservation with user_id:", user_id, "vehicle_id:", vehicle_id)

    const result = await queryDb(
      `INSERT INTO reservas (usuario_id, vehiculo_id, fecha_recogida, fecha_devolucion, costo_total, estado, creado_en)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       RETURNING id, usuario_id, vehiculo_id, fecha_recogida, fecha_devolucion, costo_total, estado, creado_en`,
      [user_id, vehicle_id, fecha_recogida, fecha_devolucion, costo_total, estado || "confirmada"],
    )

    console.log("[v0] Reservation created successfully:", result)

    if (!result || result.length === 0) {
      return Response.json({ error: "Failed to create reservation" }, { status: 500 })
    }

    return Response.json(result[0], { status: 201 })
  } catch (error) {
    console.error("[v0] Reservation creation error:", error)
    return Response.json({ error: String(error) }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const reservaId = searchParams.get("id")

    if (!reservaId) {
      return Response.json({ error: "Reservation ID is required" }, { status: 400 })
    }

    console.log("[v0] Canceling reservation:", reservaId)

    const result = await queryDb(
      `UPDATE reservas 
       SET estado = 'cancelada'
       WHERE id = $1
       RETURNING id, estado`,
      [Number.parseInt(reservaId)],
    )

    console.log("[v0] Reservation canceled:", result)

    if (!result || result.length === 0) {
      return Response.json({ error: "Reservation not found" }, { status: 404 })
    }

    return Response.json(result[0], { status: 200 })
  } catch (error) {
    console.error("[v0] Reservation cancellation error:", error)
    return Response.json({ error: String(error) }, { status: 500 })
  }
}
