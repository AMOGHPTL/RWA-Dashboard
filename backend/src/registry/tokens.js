export const CATEGORIES = {
  TREASURY: 'Bonds',
  PRIVATE_CREDIT: 'Private Credit',
  REAL_ESTATE: 'Real Estate',
  COMMODITY: 'Commodity',
  FUND: 'Tokenized Fund',
  EQUITY: 'Tokenized Equity',
};

export const CHAINS = {
  ETHEREUM: 'Ethereum',
  POLYGON: 'Polygon',
  AVALANCHE: 'Avalanche',
  SOLANA: 'Solana',
  BASE: 'Base',
  ARBITRUM: 'Arbitrum',
  STELLAR: 'Stellar',
  TRON: 'Tron',
};

// Registry: each issuer maps to a DeFiLlama protocol slug for live TVL
export const issuers = [
  {
    id: 'blackrock-buidl',
    name: 'BlackRock BUIDL',
    website: 'https://www.blackrock.com',
    description: 'BlackRock USD Institutional Digital Liquidity Fund — a tokenized money-market fund investing in US Treasuries and cash.',
    llamaSlug: 'blackrock-buidl',
    category: CATEGORIES.TREASURY,
    logo: 'BR',
    color: '#000000',
  },
  {
    id: 'hashnote',
    name: 'Circle USYC',
    website: 'https://www.circle.com/usyc',
    description: 'USYC — Short Duration Yield Coin backed by US Treasury Bills and reverse repo agreements. Originally launched by Hashnote, now operating under Circle.',
    llamaSlug: 'circle-usyc',
    category: CATEGORIES.TREASURY,
    logo: 'CY',
    color: '#0F4C75',
  },
  {
    id: 'ondo-finance',
    name: 'Ondo Finance',
    website: 'https://ondo.finance',
    description: 'Tokenized US Treasuries and money-market funds accessible on-chain via OUSG and USDY.',
    llamaSlug: 'ondo-yield-assets',
    category: CATEGORIES.TREASURY,
    logo: 'ON',
    color: '#7C3AED',
  },
  {
    id: 'franklin-templeton',
    name: 'Franklin Templeton',
    website: 'https://www.franklintempleton.com',
    description: 'Franklin OnChain U.S. Government Money Fund (BENJI / FOBXX) — one of the first tokenized mutual funds on public blockchains.',
    // Not tracked by DeFiLlama; market cap comes from FALLBACK_MCAP (BENJI suite AUM).
    llamaSlug: null,
    category: CATEGORIES.TREASURY,
    logo: 'FT',
    // Not on DeFiLlama's icon CDN — point at the company logo directly.
    // (Optional `logoUrl` overrides the DeFiLlama icon for any issuer.)
    logoUrl: 'https://logo.clearbit.com/franklintempleton.com',
    color: '#1565C0',
  },
  {
    id: 'superstate',
    name: 'Superstate USTB',
    website: 'https://superstate.com/assets/ustb',
    description: 'Short Duration US Government Securities Fund (USTB). Investment management transitioned to Invesco in Q2 2026; same USTB ticker and token contract.',
    llamaSlug: 'invesco-ustb',
    category: CATEGORIES.TREASURY,
    logo: 'SS',
    color: '#0D9488',
  },
  {
    id: 'openeden',
    name: 'OpenEden',
    website: 'https://openeden.com',
    description: 'On-chain T-Bills vault providing direct access to US Treasury Bills.',
    llamaSlug: 'openeden-tbill',
    category: CATEGORIES.TREASURY,
    logo: 'OE',
    color: '#059669',
  },
  {
    id: 'matrixdock',
    name: 'Matrixdock',
    website: 'https://www.matrixdock.com',
    description: 'STBT — Short-term Treasury Bill Token backed 1:1 by US T-Bills, offering permissioned on-chain access to short-term government securities.',
    llamaSlug: 'matrixdock-stbt',
    category: CATEGORIES.TREASURY,
    logo: 'MD',
    color: '#475569',
  },
  {
    id: 'spiko',
    name: 'Spiko',
    website: 'https://spiko.io',
    description: 'Tokenized money-market funds backed by US Treasury bills and EU government securities, providing permissioned on-chain yield to institutional investors.',
    llamaSlug: 'spiko',
    category: CATEGORIES.TREASURY,
    logo: 'SP',
    color: '#0EA5E9',
  },
  {
    id: 'mountain-protocol',
    name: 'Mountain Protocol',
    website: 'https://mountainprotocol.com',
    description: 'USDM — a permissionless yield-bearing stablecoin backed by short-term US Treasuries.',
    llamaSlug: 'mountain-protocol',
    category: CATEGORIES.TREASURY,
    logo: 'MT',
    color: '#0369A1',
  },
  {
    id: 'maple-finance',
    name: 'Maple Finance',
    website: 'https://maple.finance',
    description: 'Institutional-grade undercollateralized lending protocol for private credit on-chain.',
    llamaSlug: 'maple',
    category: CATEGORIES.PRIVATE_CREDIT,
    logo: 'MP',
    color: '#DC2626',
  },
  {
    id: 'centrifuge',
    name: 'Centrifuge',
    website: 'https://centrifuge.io',
    description: 'Protocol for bringing real-world assets on-chain as collateral — invoices, mortgages, royalties.',
    llamaSlug: 'centrifuge-protocol',
    category: CATEGORIES.PRIVATE_CREDIT,
    logo: 'CF',
    color: '#2563EB',
  },
  {
    id: 'goldfinch',
    name: 'Goldfinch',
    website: 'https://goldfinch.finance',
    description: 'Decentralized credit protocol issuing loans to companies in emerging markets without crypto collateral.',
    llamaSlug: 'goldfinch',
    category: CATEGORIES.PRIVATE_CREDIT,
    logo: 'GF',
    color: '#D97706',
  },
  {
    id: 'truefi',
    name: 'TrueFi',
    website: 'https://truefi.io',
    description: 'Uncollateralized on-chain lending for institutional borrowers — credit lines backed by off-chain legal agreements.',
    llamaSlug: 'truefi',
    category: CATEGORIES.PRIVATE_CREDIT,
    logo: 'TF',
    color: '#1E40AF',
  },
  {
    id: 'backed-finance',
    name: 'Backed Finance',
    website: 'https://backed.fi',
    description: 'Tokenized bonds and ETFs — on-chain wrappers for traditional fixed-income securities and index funds.',
    llamaSlug: 'backedfi',
    category: CATEGORIES.TREASURY,
    logo: 'BK',
    color: '#7C3AED',
  },
  {
    id: 'realtoken',
    name: 'RealT',
    website: 'https://realt.co',
    description: 'Tokenized real estate — fractional ownership of US rental properties on Ethereum.',
    llamaSlug: 'realt-tokens',
    category: CATEGORIES.REAL_ESTATE,
    logo: 'RT',
    color: '#B45309',
  },
  {
    id: 'paxos-gold',
    name: 'Paxos Gold',
    website: 'https://paxos.com/paxgold',
    description: 'PAXG — each token is backed by one fine troy ounce of physical gold held in professional vaults.',
    llamaSlug: 'paxos-gold',
    category: CATEGORIES.COMMODITY,
    logo: 'PG',
    color: '#CA8A04',
  },
  {
    id: 'tether-gold',
    name: 'Tether Gold',
    website: 'https://gold.tether.to',
    description: 'XAUT — each token represents ownership of one fine troy ounce of gold on London Good Delivery bars held in Swiss vaults.',
    llamaSlug: 'tether-gold',
    category: CATEGORIES.COMMODITY,
    logo: 'XAU',
    color: '#F59E0B',
  },
  {
    id: 'swarm-markets',
    name: 'Swarm Markets',
    website: 'https://swarm.markets',
    description: 'Tokenized equities and ETFs — regulated DeFi platform for on-chain access to traditional stock and index fund ownership.',
    llamaSlug: 'swarm-markets',
    category: CATEGORIES.EQUITY,
    logo: 'SW',
    color: '#10B981',
  },
];

// Static on-chain deployment data for token details
export const deployments = [
  // BlackRock BUIDL
  { issuerId: 'blackrock-buidl', chain: 'Ethereum', symbol: 'BUIDL', contractAddress: '0x7712c34205737192402172409a8F7ccef8aA2AEc', decimals: 6, launchDate: '2024-03-15' },
  // Hashnote
  { issuerId: 'hashnote', chain: 'Ethereum', symbol: 'USYC', contractAddress: '0x136471a34f6ef19fE571EFFC1CA711fdb8E49f2b', decimals: 6, launchDate: '2023-11-01' },
  // Ondo Finance
  { issuerId: 'ondo-finance', chain: 'Ethereum', symbol: 'OUSG', contractAddress: '0x1B19C19393e2d034D8Ff31ff34c81252FcBbee92', decimals: 18, launchDate: '2023-01-10' },
  { issuerId: 'ondo-finance', chain: 'Ethereum', symbol: 'USDY', contractAddress: '0x96F6eF951840721AdBF46Ac996b59E0235CB985C', decimals: 18, launchDate: '2023-08-01' },
  { issuerId: 'ondo-finance', chain: 'Solana', symbol: 'USDY', contractAddress: 'A1KLoBrKBde8Ty9qtNQUtq3C2ortoC3u7twggz7sEto6', decimals: 6, launchDate: '2023-09-01' },
  // Franklin Templeton
  { issuerId: 'franklin-templeton', chain: 'Stellar', symbol: 'BENJI', contractAddress: 'BENJI_STELLAR', decimals: 0, launchDate: '2021-04-01' },
  { issuerId: 'franklin-templeton', chain: 'Polygon', symbol: 'BENJI', contractAddress: '0xfB5c6815cA3AC72Ce9F5006869AE67f18bF77006', decimals: 6, launchDate: '2023-06-01' },
  // Superstate
  { issuerId: 'superstate', chain: 'Ethereum', symbol: 'USTB', contractAddress: '0x43415eB6ff9DB7E26A15b704e7A3eDCe97d31C4e', decimals: 6, launchDate: '2023-10-01' },
  // OpenEden
  { issuerId: 'openeden', chain: 'Ethereum', symbol: 'TBILL', contractAddress: '0xdd50C053C096CB04A3e3362E2b622529EC5f2e8a', decimals: 6, launchDate: '2023-06-01' },
  // Matrixdock
  { issuerId: 'matrixdock', chain: 'Ethereum', symbol: 'STBT', contractAddress: '0x530824DA86689C9C17CdC2871Ff29B058345b44a', decimals: 18, launchDate: '2022-12-01' },
  // Mountain Protocol
  { issuerId: 'mountain-protocol', chain: 'Ethereum', symbol: 'USDM', contractAddress: '0x59D9356E565Ab3A36dD77763Fc0d87fEaf85508C', decimals: 18, launchDate: '2023-09-01' },
  { issuerId: 'mountain-protocol', chain: 'Base', symbol: 'USDM', contractAddress: '0x98a40b9d16Af372E5efBdc040AC97b2C2A01B697', decimals: 18, launchDate: '2024-01-01' },
  // Maple
  { issuerId: 'maple-finance', chain: 'Ethereum', symbol: 'MPL', contractAddress: '0x33349B282065b0284d756F0577FB39c158F935e6', decimals: 18, launchDate: '2021-04-01' },
  // Centrifuge
  { issuerId: 'centrifuge', chain: 'Ethereum', symbol: 'CFG', contractAddress: '0xc221b7E65FfC80DE234bbB6667aBDd46593D34F0', decimals: 18, launchDate: '2021-05-01' },
  { issuerId: 'centrifuge', chain: 'Arbitrum', symbol: 'CFG', contractAddress: '0x9d5765ae1c95c21d4cc3b1d5bba71bad3b012b68', decimals: 18, launchDate: '2022-06-01' },
  // Goldfinch
  { issuerId: 'goldfinch', chain: 'Ethereum', symbol: 'GFI', contractAddress: '0xdab396cCF3d84Cf2D07C4454e10C8A6F5b008D2b', decimals: 18, launchDate: '2022-01-01' },
  // TrueFi
  { issuerId: 'truefi', chain: 'Ethereum', symbol: 'TRU', contractAddress: '0x4C19596f5aAfF459fA38B0f7eD92F11AE6543784', decimals: 8, launchDate: '2020-11-01' },
  // Backed Finance
  { issuerId: 'backed-finance', chain: 'Ethereum', symbol: 'bIBIT1', contractAddress: '0x3b8cBEB11aC8C93A4571E44082a3FDfA45135D55', decimals: 18, launchDate: '2022-09-01' },
  { issuerId: 'backed-finance', chain: 'Ethereum', symbol: 'bC3M', contractAddress: '0x2F123cF3F37CE3328CC9B5b8415f9EC5109b45e7', decimals: 18, launchDate: '2022-10-01' },
  // RealT
  { issuerId: 'realtoken', chain: 'Ethereum', symbol: 'RealT', contractAddress: '0x5d69A4c2CB78C4155f66b4c8Cc46e6A6d6d71a23', decimals: 18, launchDate: '2020-01-01' },
  // Paxos Gold
  { issuerId: 'paxos-gold', chain: 'Ethereum', symbol: 'PAXG', contractAddress: '0x45804880De22913dAFE09f4980848ECE6EcbAf78', decimals: 18, launchDate: '2019-09-01' },
  // Tether Gold
  { issuerId: 'tether-gold', chain: 'Ethereum', symbol: 'XAUT', contractAddress: '0x68749665FF8D2d112Fa859AA293F07A622782F38', decimals: 6, launchDate: '2020-01-23' },
  { issuerId: 'tether-gold', chain: 'Tron', symbol: 'XAUT', contractAddress: 'TN5fQNwQBt6yLHSMKGZ5e2MBK8MNZG9N3f', decimals: 6, launchDate: '2020-06-01' },
  // Swarm Markets
  { issuerId: 'swarm-markets', chain: 'Polygon', symbol: 'sTSLA', contractAddress: '0x0f3FDF5d53E0de9a0Bfc1F1FE5c4E0b9e35Cf5F9', decimals: 18, launchDate: '2021-08-01' },
  { issuerId: 'swarm-markets', chain: 'Ethereum', symbol: 'sAMZN', contractAddress: '0xeC74B4D2BeB3b8B07eF5d4bE6ab5B4cF93f88680', decimals: 18, launchDate: '2022-01-01' },
];
