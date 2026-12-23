import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TextInput, Select, ServicePicker, StepProgress } from '@/presentation/components/common/form';

describe('campos de formulario', () => {
  test('la etiqueta queda unida a su campo', () => {
    render(<TextInput label="Precio" value="" onChange={() => {}} />);

    expect(screen.getByText('Precio')).toBeInTheDocument();
  });

  test('el select arma sus opciones y un marcador inicial', async () => {
    render(
      <Select
        label="Periodo"
        opciones={[
          { value: 'Mensual', label: 'Mensual' },
          { value: 'Anual', label: 'Anual' },
        ]}
        value=""
        onChange={() => {}}
      />
    );

    await userEvent.click(screen.getByRole('combobox', { name: 'Periodo' }));
    expect(screen.getByRole('option', { name: 'Seleccionar' })).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });
});

describe('ServicePicker', () => {
  test('ofrece los siete servicios de la base', () => {
    render(<ServicePicker seleccionados={[]} onAlternar={() => {}} />);

    expect(screen.getAllByRole('button')).toHaveLength(7);
  });

  test('marca los servicios ya elegidos', () => {
    render(<ServicePicker seleccionados={['wifi']} onAlternar={() => {}} />);

    expect(screen.getByRole('button', { name: /wifi/i })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /luz/i })).toHaveAttribute('aria-pressed', 'false');
  });

  test('al pulsar avisa cual servicio cambio', async () => {
    const alternar = vi.fn();
    render(<ServicePicker seleccionados={[]} onAlternar={alternar} />);

    await userEvent.click(screen.getByRole('button', { name: /agua/i }));

    expect(alternar).toHaveBeenCalledWith('agua');
  });
});

describe('StepProgress', () => {
  test('dice en que paso va', () => {
    render(<StepProgress paso={3} total={8} />);

    expect(screen.getByText('3 de 8')).toBeInTheDocument();
  });
});
