import { describe, it, expect } from 'vitest';
import { parsePiecesCSV } from './csvHelper';

describe('parsePiecesCSV', () => {
  it('round-trips CutWizard Spanish exported CSV format including rotation lock', () => {
    const csv = [
      'Nombre,Ancho (mm),Alto (mm),Cantidad,Rotacion Libre',
      '"Lateral Izquierdo",600,750,2,NO',
      '"Tapa Superior",900,600,1,SI',
    ].join('\n');

    const pieces = parsePiecesCSV(csv);
    expect(pieces).toHaveLength(2);
    expect(pieces[0]).toMatchObject({
      name: 'Lateral Izquierdo',
      width: 600,
      height: 750,
      quantity: 2,
      canRotate: false,
    });
    expect(pieces[1]).toMatchObject({
      name: 'Tapa Superior',
      width: 900,
      height: 600,
      quantity: 1,
      canRotate: true,
    });
  });

  it('round-trips English headers and handles quoted commas cleanly', () => {
    const csv = [
      'Name;Width (mm);Height (mm);Quantity;Free Rotation',
      '"Door, Left";450;750;2;NO',
      '"Shelf, Inner";864;550;3;YES',
    ].join('\n');

    const pieces = parsePiecesCSV(csv);
    expect(pieces).toHaveLength(2);
    expect(pieces[0].name).toBe('Door, Left');
    expect(pieces[0].canRotate).toBe(false);
    expect(pieces[1].name).toBe('Shelf, Inner');
    expect(pieces[1].quantity).toBe(3);
    expect(pieces[1].canRotate).toBe(true);
  });

  it('parses headerless CSV using positional columns [W, H, Qty, Name, Rotate]', () => {
    const csv = '600,400,2,Repisa,no';
    const pieces = parsePiecesCSV(csv);
    expect(pieces).toHaveLength(1);
    expect(pieces[0]).toMatchObject({
      width: 600,
      height: 400,
      quantity: 2,
      name: 'Repisa',
      canRotate: false,
    });
  });
});
