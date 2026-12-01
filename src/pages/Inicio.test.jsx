import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import Inicio from "./Inicio"
import { obtenerDestinos } from "../services/destinosApi"

jest.mock("../services/destinosApi", () => ({
  obtenerDestinos: jest.fn()
}))

const destinosMock = [
  {
    id: "san-pedro",
    ciudad: "San Pedro de Atacama",
    pais: "Chile",
    descripcion: "Desierto, paisajes altiplánicos y cielos privilegiados.",
    actividades: [
      "Valle de la Luna",
      "Géiseres del Tatio",
      "Lagunas Altiplánicas"
    ]
  },
  {
    id: "puerto-varas",
    ciudad: "Puerto Varas",
    pais: "Chile",
    descripcion: "Naturaleza, volcanes y lagos del sur de Chile.",
    actividades: [
      "Lago Llanquihue",
      "Volcán Osorno",
      "Saltos del Petrohué"
    ]
  }
]

describe("Inicio", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test("muestra los destinos obtenidos desde la API REST", async () => {
    obtenerDestinos.mockResolvedValue(destinosMock)

    render(
      <MemoryRouter>
        <Inicio />
      </MemoryRouter>
    )

    expect(
      await screen.findByText("San Pedro de Atacama")
    ).toBeInTheDocument()

    expect(
      screen.getByText("Puerto Varas")
    ).toBeInTheDocument()

    expect(
      obtenerDestinos
    ).toHaveBeenCalled()
  })

  test("muestra mensaje de error cuando falla la consulta", async () => {
    obtenerDestinos.mockRejectedValue(
      new Error("No fue posible obtener los destinos.")
    )

    render(
      <MemoryRouter>
        <Inicio />
      </MemoryRouter>
    )

    expect(
      await screen.findByText(
        /no pudimos cargar los destinos/i
      )
    ).toBeInTheDocument()

    expect(
      screen.getByText(
        /no fue posible obtener los destinos/i
      )
    ).toBeInTheDocument()
  })

  test("permite actualizar los destinos", async () => {
    obtenerDestinos.mockResolvedValue(destinosMock)

    render(
      <MemoryRouter>
        <Inicio />
      </MemoryRouter>
    )

    await screen.findByText(
      "San Pedro de Atacama"
    )

    const botonActualizar =
      screen.getByRole("button", {
        name: /actualizar destinos/i
      })

    fireEvent.click(botonActualizar)

    await waitFor(() => {
      expect(
        obtenerDestinos
      ).toHaveBeenCalledTimes(2)
    })
  })

  test("permite reintentar después de un error", async () => {
    obtenerDestinos
      .mockRejectedValueOnce(
        new Error(
          "No fue posible obtener los destinos."
        )
      )
      .mockResolvedValueOnce(destinosMock)

    render(
      <MemoryRouter>
        <Inicio />
      </MemoryRouter>
    )

    const botonReintentar =
      await screen.findByRole("button", {
        name: /reintentar/i
      })

    fireEvent.click(botonReintentar)

    expect(
      await screen.findByText(
        "San Pedro de Atacama"
      )
    ).toBeInTheDocument()

    expect(
      obtenerDestinos
    ).toHaveBeenCalledTimes(2)
  })
})
