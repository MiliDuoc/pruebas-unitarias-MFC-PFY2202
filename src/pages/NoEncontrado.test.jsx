import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import NoEncontrado from "./NoEncontrado"

describe("NoEncontrado", () => {
  test("muestra página 404", () => {
    render(
      <MemoryRouter>
        <NoEncontrado />
      </MemoryRouter>
    )

    expect(
      screen.getByText("404")
    ).toBeInTheDocument()

    expect(
      screen.getByText(/página no encontrada/i)
    ).toBeInTheDocument()

    expect(
      screen.getByRole("link", {
        name: /volver al inicio/i
      })
    ).toBeInTheDocument()
  })
})
