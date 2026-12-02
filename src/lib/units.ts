export type UnitDomainId =
  | 'length'
  | 'weight'
  | 'temperature'
  | 'data'
  | 'speed'
  | 'area'
  | 'volume'
  | 'pressure';

export interface UnitItem {
  id: string;
  label: string;
  symbol: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

export interface UnitDomain {
  id: UnitDomainId;
  name: string;
  units: UnitItem[];
}

const lin = (id: string, label: string, symbol: string, factor: number): UnitItem => ({
  id,
  label,
  symbol,
  toBase: (v) => v * factor,
  fromBase: (v) => v / factor,
});

export const UNIT_DOMAINS: UnitDomain[] = [
  {
    id: 'length',
    name: 'Length',
    units: [
      lin('mm', 'Millimeter', 'mm', 0.001),
      lin('cm', 'Centimeter', 'cm', 0.01),
      lin('m', 'Meter', 'm', 1),
      lin('km', 'Kilometer', 'km', 1000),
      lin('in', 'Inch', 'in', 0.0254),
      lin('ft', 'Foot', 'ft', 0.3048),
      lin('yd', 'Yard', 'yd', 0.9144),
      lin('mi', 'Mile', 'mi', 1609.344),
      lin('nmi', 'Nautical Mile', 'nmi', 1852),
    ],
  },
  {
    id: 'weight',
    name: 'Mass / Weight',
    units: [
      lin('mg', 'Milligram', 'mg', 1e-6),
      lin('g', 'Gram', 'g', 0.001),
      lin('kg', 'Kilogram', 'kg', 1),
      lin('t', 'Metric Tonne', 't', 1000),
      lin('oz', 'Ounce', 'oz', 0.028349523125),
      lin('lb', 'Pound', 'lb', 0.45359237),
      lin('st', 'Stone', 'st', 6.35029318),
    ],
  },
  {
    id: 'temperature',
    name: 'Temperature',
    units: [
      { id: 'c', label: 'Celsius', symbol: '°C', toBase: (v) => v, fromBase: (v) => v },
      {
        id: 'f',
        label: 'Fahrenheit',
        symbol: '°F',
        toBase: (v) => ((v - 32) * 5) / 9,
        fromBase: (v) => (v * 9) / 5 + 32,
      },
      {
        id: 'k',
        label: 'Kelvin',
        symbol: 'K',
        toBase: (v) => v - 273.15,
        fromBase: (v) => v + 273.15,
      },
    ],
  },
  {
    id: 'data',
    name: 'Data Storage',
    units: [
      lin('bit', 'Bit', 'b', 0.125),
      lin('B', 'Byte', 'B', 1),
      lin('KB', 'Kilobyte (1000)', 'KB', 1e3),
      lin('KiB', 'Kibibyte (1024)', 'KiB', 1024),
      lin('MB', 'Megabyte (1000²)', 'MB', 1e6),
      lin('MiB', 'Mebibyte (1024²)', 'MiB', 1024 ** 2),
      lin('GB', 'Gigabyte (1000³)', 'GB', 1e9),
      lin('GiB', 'Gibibyte (1024³)', 'GiB', 1024 ** 3),
      lin('TB', 'Terabyte (1000⁴)', 'TB', 1e12),
      lin('TiB', 'Tebibyte (1024⁴)', 'TiB', 1024 ** 4),
    ],
  },
  {
    id: 'speed',
    name: 'Speed',
    units: [
      lin('mps', 'Meters / second', 'm/s', 1),
      lin('kph', 'Kilometers / hour', 'km/h', 1 / 3.6),
      lin('mph', 'Miles / hour', 'mph', 0.44704),
      lin('kn', 'Knots', 'kn', 1852 / 3600),
      lin('fps', 'Feet / second', 'ft/s', 0.3048),
    ],
  },
  {
    id: 'area',
    name: 'Area',
    units: [
      lin('cm2', 'Square cm', 'cm²', 1e-4),
      lin('m2', 'Square meter', 'm²', 1),
      lin('ha', 'Hectare', 'ha', 1e4),
      lin('km2', 'Square km', 'km²', 1e6),
      lin('ft2', 'Square foot', 'ft²', 0.09290304),
      lin('ac', 'Acre', 'ac', 4046.8564224),
      lin('mi2', 'Square mile', 'mi²', 2589988.110336),
    ],
  },
  {
    id: 'volume',
    name: 'Volume',
    units: [
      lin('ml', 'Milliliter', 'mL', 0.001),
      lin('l', 'Liter', 'L', 1),
      lin('m3', 'Cubic meter', 'm³', 1000),
      lin('tsp', 'US Teaspoon', 'tsp', 0.00492892159375),
      lin('tbsp', 'US Tablespoon', 'tbsp', 0.01478676478125),
      lin('floz', 'US Fluid Ounce', 'fl oz', 0.0295735295625),
      lin('cup', 'US Cup', 'cup', 0.2365882365),
      lin('gal', 'US Gallon', 'gal', 3.785411784),
    ],
  },
  {
    id: 'pressure',
    name: 'Pressure',
    units: [
      lin('pa', 'Pascal', 'Pa', 1),
      lin('kpa', 'Kilopascal', 'kPa', 1000),
      lin('bar', 'Bar', 'bar', 100000),
      lin('psi', 'PSI', 'psi', 6894.757293168),
      lin('atm', 'Atmosphere', 'atm', 101325),
    ],
  },
];

export function convertUnit(
  domainId: UnitDomainId,
  value: number,
  fromId: string,
  toId: string
): number {
  const domain = UNIT_DOMAINS.find((d) => d.id === domainId);
  if (!domain) return NaN;
  const from = domain.units.find((u) => u.id === fromId);
  const to = domain.units.find((u) => u.id === toId);
  if (!from || !to) return NaN;
  return to.fromBase(from.toBase(value));
}

export function formatUnitNumber(n: number): string {
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e9 || abs < 1e-5) return n.toExponential(6).replace(/\.?0+e/, 'e');
  return Number(n.toPrecision(8)).toString();
}
