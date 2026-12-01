import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import DestinoCard from "./DestinoCard"

const destino = {
  id: "san-pedro",
  ciudad: "San Pedro de Atacama",
  pais: "Chile",
  descripcion: "Desierto y paisajes altiplánicos.",
  actividades: [
    "Valle de la Luna",
    "Géiseres del Tatio"
  ]
}

describe("DestinoCard", () => {
  test("muestra la información del destino", () => {
    render(
      <MemoryRouter>
        <DestinoCard destino={destino} />
      </MemoryRouter>
    )

    expect(
      screen.getByText("San Pedro de Atacama")
    ).toBeInTheDocument()

    expect(
      screen.getByText("Chile")
    ).toBeInTheDocument()

    expect(
      screen.getByText("Valle de la Luna")
    ).toBeInTheDocument()

    expect(
      screen.getByRole("link", {
        name: /ver vuelos y hoteles/i
      })
    ).toHaveAttribute(
      "href",
      "/destino/san-pedro"
    )
  })
})
