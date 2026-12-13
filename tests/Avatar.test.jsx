import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Avatar, inicialesDe } from '@/presentation/components/common/Avatar';

describe('inicialesDe', () => {
  it('toma la primera letra del nombre y del apellido', () => {
    expect(inicialesDe('Lucia', 'Ramos')).toBe('LR');
  });

  it('con solo el nombre devuelve una letra', () => {
    expect(inicialesDe('Diego')).toBe('D');
  });

  it('sin nombre usa el correo', () => {
    expect(inicialesDe('', '', 'ana@ustay.pe')).toBe('A');
  });

  it('sin nada devuelve la letra por defecto', () => {
    expect(inicialesDe()).toBe('U');
  });

  it('ignora los espacios sueltos', () => {
    expect(inicialesDe('  ', '  ', ' pedro@ustay.pe')).toBe('P');
  });
});

describe('Avatar', () => {
  it('sin foto muestra las iniciales', () => {
    render(<Avatar nombre="Lucia" apellido="Ramos" />);
    expect(screen.getByText('LR')).toBeInTheDocument();
  });

  it('con foto muestra la imagen', () => {
    render(<Avatar nombre="Lucia" apellido="Ramos" foto="https://ustay.pe/foto.jpg" />);
    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://ustay.pe/foto.jpg');
  });

  it('si la foto no carga cae a las iniciales', () => {
    render(<Avatar nombre="Lucia" apellido="Ramos" foto="rota.jpg" />);
    fireEvent.error(screen.getByRole('img'));
    expect(screen.getByText('LR')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('el mismo nombre recibe siempre el mismo color', () => {
    const { container: uno } = render(<Avatar nombre="Lucia" />);
    const { container: dos } = render(<Avatar nombre="Lucia" />);
    expect(uno.firstChild.className).toBe(dos.firstChild.className);
  });

  it('respeta el tamano pedido', () => {
    const { container } = render(<Avatar nombre="Lucia" tamano="lg" />);
    expect(container.firstChild.className).toContain('w-24');
  });
});
