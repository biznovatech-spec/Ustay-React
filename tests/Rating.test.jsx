import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Rating } from '@/presentation/components/common/Rating';

describe('Rating', () => {
  test('muestra la valoracion como numero por defecto', () => {
    const { container } = render(<Rating valor={4.2} />);

    expect(screen.getByText('4.2')).toBeInTheDocument();
    expect(container.querySelectorAll('svg')).toHaveLength(1);
  });

  test('en modo estrellas pinta siempre cinco', () => {
    const { container } = render(<Rating valor={3} estrellas />);

    expect(container.querySelectorAll('svg')).toHaveLength(5);
  });

  test('anuncia la valoracion a los lectores de pantalla', () => {
    render(<Rating valor={4} estrellas />);

    expect(screen.getByLabelText('4 de 5')).toBeInTheDocument();
  });

  test('redondea la valoracion que llega con decimales', () => {
    render(<Rating valor="4.6" estrellas />);

    expect(screen.getByLabelText('5 de 5')).toBeInTheDocument();
  });

  test('sin valoracion no revienta y marca cero', () => {
    render(<Rating estrellas />);

    expect(screen.getByLabelText('0 de 5')).toBeInTheDocument();
  });

  test('acepta clases extra del componente que lo usa', () => {
    const { container } = render(<Rating valor={3} className="ml-auto" />);

    expect(container.firstChild).toHaveClass('ml-auto');
  });
});
