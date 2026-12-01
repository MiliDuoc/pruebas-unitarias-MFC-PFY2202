/**
 * @jest-environment node
 */

import { setupServer } from "msw/node"
import { handlers } from "./handlers"

const server = setupServer(...handlers)

beforeAll(() => {
  server.listen({
    onUnhandledRequest: "error"
  })
})

afterEach(() => {
  server.resetHandlers()
})

afterAll(() => {
  server.close()
})

describe("MSW - integraciones backend", () => {
  test("REST devuelve destinos disponibles", async () => {
    const respuesta = await fetch(
      "http://localhost/api/destinos"
    )

    expect(respuesta.ok).toBe(true)

    const datos = await respuesta.json()

    expect(Array.isArray(datos)).toBe(true)
    expect(datos.length).toBeGreaterThan(0)

    expect(
      datos.some(
        (destino) =>
          destino.ciudad ===
          "San Pedro de Atacama"
      )
    ).toBe(true)
  })

  test("REST permite simular error 500", async () => {
    const respuesta = await fetch(
      "http://localhost/api/destinos?error=500"
    )

    expect(respuesta.status).toBe(500)

    const datos = await respuesta.json()

    expect(datos.mensaje).toMatch(
      /no fue posible obtener los destinos/i
    )
  })

  test("GraphQL devuelve vuelos y hoteles", async () => {
    const respuesta = await fetch(
      "http://localhost/graphql",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          query: `
            query GetOpcionesViaje($destino: String!) {
              opcionesViaje(destino: $destino) {
                vuelos {
                  id
                  aerolinea
                }
                hoteles {
                  id
                  nombre
                }
              }
            }
          `,
          variables: {
            destino: "san-pedro"
          }
        })
      }
    )

    expect(respuesta.ok).toBe(true)

    const resultado = await respuesta.json()

    expect(
      resultado.data.opcionesViaje.vuelos.length
    ).toBeGreaterThan(0)

    expect(
      resultado.data.opcionesViaje.hoteles.length
    ).toBeGreaterThan(0)
  })

  test("GraphQL permite simular error", async () => {
    const respuesta = await fetch(
      "http://localhost/graphql",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Simular-Error": "true"
        },
        body: JSON.stringify({
          query: `
            query GetOpcionesViaje($destino: String!) {
              opcionesViaje(destino: $destino) {
                vuelos {
                  id
                }
                hoteles {
                  id
                }
              }
            }
          `,
          variables: {
            destino: "san-pedro"
          }
        })
      }
    )

    const resultado = await respuesta.json()

    expect(resultado.errors).toBeDefined()

    expect(
      resultado.errors[0].message
    ).toMatch(/error simulado/i)
  })
})
