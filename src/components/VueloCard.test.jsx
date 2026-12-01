import { render, screen } from "@testing-library/react"
import VueloCard from "./VueloCard"

const vuelo = {
  id: "V001",
  aerolinea: "LATAM",
  origen: "Santiago",
  destino: "Calama",
  fecha: "15-12-2026",
  precio: 84990,
  disponible: true
}

describe("VueloCard", () => {
  test("muestra los datos del vuelo", () => {
    render(<VueloCard vuelo={vuelo} />)

    expect(
      screen.getByText("LATAM")
    ).toBeInTheDocument()

    expect(
      screen.getByText(/Santiago/)
    ).toBeInTheDocument()

    expect(
      screen.getByText(/Calama/)
    ).toBeInTheDocument()

    expect(
      screen.getByText("Disponible")
    ).toBeInTheDocument()

    expect(
      screen.getByText(/\$84\.990/)
    ).toBeInTheDocument()
  })
})
