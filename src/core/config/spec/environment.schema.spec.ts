import { EnvironmentSchema, transformEnvironment } from '../environment.schema';

const parse = (environment: Record<string, string>) =>
  transformEnvironment(EnvironmentSchema.parse(environment));

describe('EnvironmentSchema database pool settings', () => {
  it('should leave the pool settings unset so PrismaConfig applies its defaults', () => {
    const config = parse({});
    expect(config.databasePoolMax).toBeUndefined();
    expect(config.databaseConnectionTimeoutMs).toBeUndefined();
  });

  it('should parse positive integers', () => {
    const config = parse({
      DATABASE_POOL_MAX: '25',
      DATABASE_CONNECTION_TIMEOUT_MS: '2147483647',
    });
    expect(config.databasePoolMax).toBe(25);
    expect(config.databaseConnectionTimeoutMs).toBe(2147483647);
  });

  it.each(['0', '-1', '1.5', 'abc', '', ' 5', '010'])(
    'should reject DATABASE_POOL_MAX=%p',
    (value) => {
      expect(() => parse({ DATABASE_POOL_MAX: value })).toThrow();
    },
  );

  it.each(['0', '-1', '1.5', 'abc', '', '2147483648'])(
    'should reject DATABASE_CONNECTION_TIMEOUT_MS=%p',
    (value) => {
      expect(() => parse({ DATABASE_CONNECTION_TIMEOUT_MS: value })).toThrow();
    },
  );

  it('should not require DATABASE_URL', () => {
    expect(() => parse({})).not.toThrow();
    expect(
      Object.keys(parse({ DATABASE_URL: 'postgresql://app@db/app_db' })),
    ).not.toContain('databaseUrl');
  });
});

describe('EnvironmentSchema PRISMA_QUERY_MAX_STR_LEN', () => {
  it('should leave the setting unset so the query formatter applies its default', () => {
    expect(parse({}).prismaQueryMaxStrLen).toBeUndefined();
  });

  it.each([
    ['1', 1],
    ['500', 500],
    ['9007199254740991', Number.MAX_SAFE_INTEGER],
  ])('should parse PRISMA_QUERY_MAX_STR_LEN=%p as %p', (value, expected) => {
    const config = parse({ PRISMA_QUERY_MAX_STR_LEN: value });
    expect(config.prismaQueryMaxStrLen).toBe(expected);
  });

  it.each([
    '0',
    '-1',
    '1.5',
    'abc',
    '',
    ' 5',
    '010',
    '1e3',
    '0x10',
    '+1',
    '9007199254740992',
  ])('should reject PRISMA_QUERY_MAX_STR_LEN=%p', (value) => {
    expect(() => parse({ PRISMA_QUERY_MAX_STR_LEN: value })).toThrow();
  });
});
