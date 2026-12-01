import {
  fireEvent,
  render,
  screen,
  waitFor
} from "@testing-library/react"

import {
  MemoryRouter,
  Route,
  Routes
} from "react-router-dom"

import DestinoDetalle from "./DestinoDetalle"

const mockUseQuery = jest.fn()
const mockRefetch = jest.fn()

jest.mock("@apollo/client", () => ({
  gql: (strings) => strings.join("")
}))

jest.mock("@apollo/client/react", () => ({
  useQuery: (...args) => mockUseQuery(...args)
}))

const datosMock = {
  opcionesViaje: {
    vuelos: [
      {
        id: "V001",
        aerolinea: "LATAM",
        origen: "Santiago",
        destino: "Calama",
        fecha: "15-12-2026",
        precio: 84990,
        disponible: true
      },
      {
        id: "V002",
        aerolinea: "Sky Airline",
        origen: "Santiago",
        destino: "Calama",
        fecha: "16-12-2026",
        precio: 72990,
        disponible: true
      }
    ],

    hoteles: [
      {
        id: "H001",
        nombre: "Hotel Atacama",
        noches: 3,
        precio: 189990,
        disponible: true
      },
      {
        id: "H002",
        nombre: "Casa del Desierto",
        noches: 3,
        precio: 149990,
        disponible: true
      }
    ]
  }
}

function renderizarDetalle() {
  return render(
    <MemoryRouter
      initialEntries={[
        "/destino/san-pedro"
      ]}
    >
      <Routes>
        <Route
          path="/destino/:id"
          element={<DestinoDetalle />}
        />
      </Routes>
    </MemoryRouter>
  )
}

describe("DestinoDetalle", () => {
  beforeEach(() => {
    jest.clearAllMocks()

    mockRefetch.mockResolvedValue({
      data: datosMock
    })

    mockUseQuery.mockReturnValue({
      loading: false,
      error: null,
      data: datosMock,
      refetch: mockRefetch
    })
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  test("muestra estado de carga mientras consulta GraphQL", () => {
    mockUseQuery.mockReturnValue({
      loading: true,
      error: null,
      data: undefined,
      refetch: mockRefetch
    })

    renderizarDetalle()

    expect(
      screen.getByText(
        /consultando opciones de viaje mediante graphql/i
      )
    ).toBeInTheDocument()
  })

  test("muestra error cuando falla la consulta GraphQL", () => {
    mockUseQuery.mockReturnValue({
      loading: false,
      error: new Error(
        "Error al consultar GraphQL"
      ),
      data: undefined,
      refetch: mockRefetch
    })

    renderizarDetalle()

    expect(
      screen.getByText(
        /no pudimos consultar las opciones de viaje/i
      )
    ).toBeInTheDocument()

    expect(
      screen.getByText(
        /error al consultar graphql/i
      )
    ).toBeInTheDocument()
  })

  test("muestra destino, actividades y vuelos", () => {
    renderizarDetalle()

    expect(
      screen.getByText(
        "San Pedro de Atacama"
      )
    ).toBeInTheDocument()

    expect(
      screen.getByText(
        "Valle de la Luna"
      )
    ).toBeInTheDocument()

    expect(
      screen.getByText(
        "Géiseres del Tatio"
      )
    ).toBeInTheDocument()

    expect(
      screen.getByRole(
        "tab",
        { name: /vuelos \(2\)/i }
      )
    ).toBeInTheDocument()

    expect(
      screen.getByText("LATAM")
    ).toBeInTheDocument()

    expect(
      screen.getByText("Sky Airline")
    ).toBeInTheDocument()
  })

  test("permite cambiar a la pestaña de hoteles", () => {
    renderizarDetalle()

    fireEvent.click(
      screen.getByRole(
        "tab",
        { name: /hoteles \(2\)/i }
      )
    )

    expect(
      screen.getByText(
        "Hotel Atacama"
      )
    ).toBeInTheDocument()

    expect(
      screen.getByText(
        "Casa del Desierto"
      )
    ).toBeInTheDocument()
  })

  test("actualiza normalmente las opciones mediante refetch", async () => {
    renderizarDetalle()

    fireEvent.click(
      screen.getByRole(
        "button",
        { name: /actualizar opciones/i }
      )
    )

    await waitFor(() => {
      expect(
        mockRefetch
      ).toHaveBeenCalledTimes(1)
    })
  })

  test("simula un error GraphQL y permite reintentar", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      json: jest.fn().mockResolvedValue({
        errors: [
          {
            message:
              "Error simulado del servidor GraphQL."
          }
        ]
      })
    })

    renderizarDetalle()

    fireEvent.click(
      screen.getByLabelText(
        /simular error graphql/i
      )
    )

    fireEvent.click(
      screen.getByRole(
        "button",
        { name: /actualizar opciones/i }
      )
    )

    expect(
      await screen.findByText(
        "Error simulado del servidor GraphQL."
      )
    ).toBeInTheDocument()

    expect(
      screen.getByRole(
        "button",
        { name: /reintentar consulta/i }
      )
    ).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole(
        "button",
        { name: /reintentar consulta/i }
      )
    )

    await waitFor(() => {
      expect(
        mockRefetch
      ).toHaveBeenCalledTimes(1)
    })
  })

  test("maneja error de conexión al simular GraphQL", async () => {
    global.fetch = jest.fn().mockRejectedValue(
      new Error("Error de red")
    )

    renderizarDetalle()

    fireEvent.click(
      screen.getByLabelText(
        /simular error graphql/i
      )
    )

    fireEvent.click(
      screen.getByRole(
        "button",
        { name: /actualizar opciones/i }
      )
    )

    expect(
      await screen.findByText(
        /no fue posible conectar con el servicio graphql/i
      )
    ).toBeInTheDocument()
  })

  test("muestra mensaje cuando no existen vuelos", () => {
    mockUseQuery.mockReturnValue({
      loading: false,
      error: null,
      data: {
        opcionesViaje: {
          vuelos: [],
          hoteles: []
        }
      },
      refetch: mockRefetch
    })

    renderizarDetalle()

    expect(
      screen.getByText(
        /no hay vuelos disponibles para este destino/i
      )
    ).toBeInTheDocument()
  })

  test("muestra mensaje cuando no existen hoteles", () => {
    mockUseQuery.mockReturnValue({
      loading: false,
      error: null,
      data: {
        opcionesViaje: {
          vuelos: [],
          hoteles: []
        }
      },
      refetch: mockRefetch
    })

    renderizarDetalle()

    fireEvent.click(
      screen.getByRole(
        "tab",
        { name: /hoteles \(0\)/i }
      )
    )

    expect(
      screen.getByText(
        /no hay hoteles disponibles para este destino/i
      )
    ).toBeInTheDocument()
  })
})
