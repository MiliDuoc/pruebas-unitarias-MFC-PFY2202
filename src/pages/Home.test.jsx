import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import Home from "./Home"

describe("Home", () => {
  test("muestra la portada principal de Viajes MFC", () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    )

    expect(
      screen.getByText("Viajes MFC")
    ).toBeInTheDocument()

    expect(
      screen.getByText(/descubre destinos/i)
    ).toBeInTheDocument()

    expect(
      screen.getByRole("link", {
        name: /ver destinos/i
      })
    ).toHaveAttribute("href", "/destinos")

    expect(
      screen.getByText("Destinos")
    ).toBeInTheDocument()

    expect(
      screen.getByText("Vuelos")
    ).toBeInTheDocument()

    expect(
      screen.getByText("Hoteles")
    ).toBeInTheDocument()
  })
})
