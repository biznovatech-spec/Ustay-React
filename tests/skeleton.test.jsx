import { describe, test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  Skeleton,
  SkeletonArea,
  RoomCardSkeleton,
  RoomListSkeleton,
  TestimonialsSkeleton,
} from '@/presentation/components/common/skeleton';

// los huecos que laten, con o sin la guarda de movimiento reducido
const LATIDO = '[class*="animate-pulse"]';


describe('esqueletos', () => {
  test('el bloque base late mientras carga', () => {
    const { container } = render(<Skeleton className="h-4 w-20" />);

    expect(container.firstChild.className).toMatch(/animate-pulse/);
    expect(container.firstChild).toHaveClass('h-4');
  });

  test('el area avisa a los lectores de pantalla que algo carga', () => {
    render(
      <SkeletonArea>
        <Skeleton />
      </SkeletonArea>
    );

    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  test('la tarjeta de cuarto deja los mismos huecos que la real', () => {
    const { container } = render(<RoomCardSkeleton />);

    expect(container.querySelectorAll(LATIDO).length).toBeGreaterThan(3);
  });

  test('el listado pinta tantas tarjetas como se le piden', () => {
    const { container } = render(<RoomListSkeleton tarjetas={9} />);

    expect(container.querySelectorAll(LATIDO).length).toBeGreaterThan(9);
  });

  test('los testimonios cargan con varias tarjetas', () => {
    const { container } = render(<TestimonialsSkeleton />);

    expect(container.querySelectorAll(LATIDO).length).toBeGreaterThan(3);
  });
});
