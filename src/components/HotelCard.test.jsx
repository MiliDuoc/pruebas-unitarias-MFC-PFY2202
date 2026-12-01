import { render, screen } from "@testing-library/react"
import HotelCard from "./HotelCard"

const hotel = {
  id: "H001",
  nombre: "Hotel Atacama",
  noches: 3,
  precio: 189990,
  disponible: true
}

describe("HotelCard", () => {
  test("muestra los datos del hotel", () => {
    render(<HotelCard hotel={hotel} />)

    expect(
      screen.getByText("Hotel Atacama")
    ).toBeInTheDocument()

    expect(
      screen.getByText(/3 noches/i)
    ).toBeInTheDocument()

    expect(
      screen.getByText("Disponible")
    ).toBeInTheDocument()

    expect(
      screen.getByText(/\$189\.990/)
    ).toBeInTheDocument()
  })
})
