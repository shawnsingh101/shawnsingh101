// The skeleton of the Policy subject. Every policy topic is filed once, under the Comparative Agendas Project's (CAP)
// major topics and subtopics: a coding scheme used for many countries, so it works for any of them
// (comparativeagendas.net, master codebook). For the United States, Congress's own scheme, the Congressional Research
// Service's 32 policy areas (congress.gov), is a lens: a deck carries `crs:` and is also listed under "By CRS policy
// area". Codes and names are the schemes' own; the one-line descriptions are ours. A deck says where it belongs with
// `cap: 1709` (one or more subtopic codes) and `crs: Science, Technology, Communications` in its front matter; the
// audit checks both against these lists.
export interface CapTopic { code: number; name: string; about: string; crs: string[]; subs: [number, string][] }

export const CAP: CapTopic[] = [
  { code: 1, name: 'Macroeconomics', about: 'The economy as a whole: growth, inflation, interest rates, the budget, the debt and the tax code', crs: ['Economics and Public Finance', 'Taxation'],
    subs: [[100, 'General'], [101, 'Interest rates'], [103, 'Unemployment rate'], [104, 'Monetary policy'], [105, 'National budget'], [107, 'Tax code'], [108, 'Industrial policy'], [110, 'Price control'], [199, 'Other']] },
  { code: 2, name: 'Civil rights', about: 'Discrimination, voting, speech and religion, privacy, and the rights of minorities', crs: ['Civil Rights and Liberties, Minority Issues'],
    subs: [[200, 'General'], [201, 'Minority discrimination'], [202, 'Gender discrimination'], [204, 'Age discrimination'], [205, 'Handicap discrimination'], [206, 'Voting rights'], [207, 'Freedom of speech'], [208, 'Right to privacy'], [209, 'Anti-government'], [299, 'Other']] },
  { code: 3, name: 'Health', about: 'Health care and how it is paid for, insurance, drugs, hospitals, public health and research', crs: ['Health'],
    subs: [[300, 'General'], [301, 'Health care reform'], [302, 'Insurance'], [321, 'Drug industry'], [322, 'Medical facilities'], [323, 'Insurance providers'], [324, 'Medical liability'], [325, 'Manpower'], [331, 'Disease prevention'], [332, 'Infants and children'], [333, 'Mental health'], [334, 'Long-term care'], [335, 'Drug coverage and cost'], [341, 'Tobacco abuse'], [342, 'Drug and alcohol abuse'], [398, 'R&D'], [399, 'Other']] },
  { code: 4, name: 'Agriculture', about: 'Farming, farm subsidies and trade, food safety, crop and animal disease, fishing', crs: ['Agriculture and Food', 'Animals'],
    subs: [[400, 'General'], [401, 'Trade'], [402, 'Subsidies to farmers'], [403, 'Food inspection and safety'], [404, 'Food marketing and promotion'], [405, 'Animal and crop disease'], [408, 'Fisheries and fishing'], [498, 'R&D'], [499, 'Other']] },
  { code: 5, name: 'Labor', about: 'Jobs and workers: safety, training, benefits and pensions, unions, the minimum wage', crs: ['Labor and Employment'],
    subs: [[500, 'General'], [501, 'Worker safety'], [502, 'Employment training'], [503, 'Employee benefits'], [504, 'Labor unions'], [505, 'Fair labor standards'], [506, 'Youth employment'], [529, 'Migrant and seasonal workers'], [599, 'Other']] },
  { code: 6, name: 'Education', about: 'Schools and colleges, student loans, and programs for students with particular needs', crs: ['Education'],
    subs: [[600, 'General'], [601, 'Higher'], [602, 'Elementary and secondary'], [603, 'Underprivileged'], [604, 'Vocational'], [606, 'Special'], [607, 'Excellence'], [698, 'R&D'], [699, 'Other']] },
  { code: 7, name: 'Environment', about: 'Pollution of air and water, waste, climate change, conservation of land and species', crs: ['Environmental Protection', 'Animals'],
    subs: [[700, 'General'], [701, 'Drinking water'], [703, 'Waste disposal'], [704, 'Hazardous waste'], [705, 'Air pollution and climate'], [707, 'Recycling'], [708, 'Indoor hazards'], [709, 'Species and forests'], [711, 'Land and water conservation'], [798, 'R&D'], [799, 'Other']] },
  { code: 8, name: 'Energy', about: 'Where energy comes from and what it costs: oil and gas, coal, nuclear, electricity, renewables', crs: ['Energy'],
    subs: [[800, 'General'], [801, 'Nuclear'], [802, 'Electricity'], [803, 'Natural gas and oil'], [805, 'Coal'], [806, 'Alternative and renewable'], [807, 'Conservation'], [898, 'R&D'], [899, 'Other']] },
  { code: 9, name: 'Immigration', about: 'Who may come, stay and become a citizen: immigration, refugees and citizenship', crs: ['Immigration'],
    subs: [[900, 'Immigration']] },
  { code: 10, name: 'Transportation', about: 'Roads, rail, air, sea and transit, and public works', crs: ['Transportation and Public Works'],
    subs: [[1000, 'General'], [1001, 'Mass transit'], [1002, 'Highways'], [1003, 'Air travel'], [1005, 'Railroads'], [1007, 'Maritime'], [1010, 'Infrastructure'], [1098, 'R&D'], [1099, 'Other']] },
  { code: 12, name: 'Law and crime', about: 'Crime and policing, courts and prisons, and family law', crs: ['Crime and Law Enforcement', 'Families', 'Law'],
    subs: [[1200, 'General'], [1201, 'Law enforcement agencies'], [1202, 'White-collar crime'], [1203, 'Illegal drugs'], [1204, 'Court administration'], [1205, 'Prisons'], [1206, 'Juvenile crime'], [1207, 'Child abuse'], [1208, 'Family issues'], [1210, 'Criminal and civil code'], [1211, 'Crime control'], [1227, 'Police'], [1299, 'Other']] },
  { code: 13, name: 'Social welfare', about: 'Help for people with low incomes, older people, people with disabilities, and child care', crs: ['Social Welfare'],
    subs: [[1300, 'General'], [1302, 'Low-income assistance'], [1303, 'Elderly assistance'], [1304, 'Disabled assistance'], [1305, 'Volunteer associations'], [1308, 'Child care'], [1399, 'Other']] },
  { code: 14, name: 'Housing', about: 'Housing and the places people live: affordability, homelessness, urban and rural development', crs: ['Housing and Community Development'],
    subs: [[1400, 'General'], [1401, 'Community development'], [1403, 'Urban development'], [1404, 'Rural housing'], [1405, 'Rural development'], [1406, 'Low-income housing'], [1407, 'Veterans'], [1408, 'Elderly'], [1409, 'Homeless'], [1498, 'R&D'], [1499, 'Other']] },
  { code: 15, name: 'Domestic commerce', about: 'Business at home: banks and markets, consumer credit, competition, patents, small business, disasters', crs: ['Commerce', 'Finance and Financial Sector', 'Sports and Recreation', 'Emergency Management'],
    subs: [[1500, 'General'], [1501, 'Banking'], [1502, 'Securities and commodities'], [1504, 'Consumer finance'], [1505, 'Insurance regulation'], [1507, 'Bankruptcy'], [1520, 'Corporate management'], [1521, 'Small businesses'], [1522, 'Copyrights and patents'], [1523, 'Disaster relief'], [1524, 'Tourism'], [1525, 'Consumer safety'], [1526, 'Sports and gambling'], [1598, 'R&D'], [1599, 'Other']] },
  { code: 16, name: 'Defense', about: 'The military: alliances, intelligence, weapons, personnel, contractors, operations abroad and homeland security', crs: ['Armed Forces and National Security', 'Emergency Management'],
    subs: [[1600, 'General'], [1602, 'Alliances'], [1603, 'Intelligence'], [1604, 'Readiness'], [1605, 'Nuclear arms'], [1606, 'Military aid'], [1608, 'Personnel'], [1610, 'Procurement'], [1611, 'Installations and land'], [1612, 'Reserve forces'], [1614, 'Hazardous waste'], [1615, 'Civil defense and homeland security'], [1616, 'Civilian personnel'], [1617, 'Contractors'], [1619, 'Foreign operations'], [1620, 'Claims against the military'], [1698, 'R&D'], [1699, 'Other']] },
  { code: 17, name: 'Technology', about: 'Science and technology: space, telecommunications, broadcasting, the internet, computers and AI', crs: ['Science, Technology, Communications'],
    subs: [[1700, 'General'], [1701, 'Space'], [1704, 'Commercial use of space'], [1705, 'Science transfer'], [1706, 'Telecommunications'], [1707, 'Broadcast'], [1708, 'Weather forecasting'], [1709, 'Computers, the internet and AI'], [1798, 'R&D'], [1799, 'Other']] },
  { code: 18, name: 'Foreign trade', about: 'Trade with other countries: agreements, exports, tariffs, foreign investment, exchange rates', crs: ['Foreign Trade and International Finance'],
    subs: [[1800, 'General'], [1802, 'Trade agreements'], [1803, 'Exports'], [1804, 'Private investments'], [1806, 'Competitiveness'], [1807, 'Tariffs and imports'], [1808, 'Exchange rates'], [1899, 'Other']] },
  { code: 19, name: 'International affairs', about: 'Relations with the world: aid, diplomacy, human rights, international organizations, terrorism', crs: ['International Affairs'],
    subs: [[1900, 'General'], [1901, 'Foreign aid'], [1902, 'Resources exploitation'], [1905, 'Developing countries'], [1906, 'International finance'], [1910, 'Western Europe'], [1921, 'Specific country'], [1925, 'Human rights'], [1926, 'International organizations'], [1927, 'Terrorism'], [1929, 'Diplomats'], [1999, 'Other']] },
  { code: 20, name: 'Government operations', about: 'How government runs itself: agencies, civil servants, contracting, elections and campaigns, scandals', crs: ['Government Operations and Politics', 'Congress'],
    subs: [[2000, 'General'], [2001, 'Intergovernmental relations'], [2002, 'Bureaucracy'], [2003, 'Postal service'], [2004, 'Employees'], [2005, 'Appointments'], [2006, 'Currency'], [2007, 'Procurement and contractors'], [2008, 'Property management'], [2009, 'Tax administration'], [2010, 'Scandals'], [2011, 'Branch relations'], [2012, 'Political campaigns'], [2013, 'Census and statistics'], [2014, 'Capital city'], [2015, 'Claims against the government'], [2030, 'National holidays'], [2099, 'Other']] },
  { code: 21, name: 'Public lands', about: 'Land and water the government holds: parks, forests, water projects, indigenous lands, territories', crs: ['Public Lands and Natural Resources', 'Native Americans', 'Water Resources Development'],
    subs: [[2100, 'General'], [2101, 'National parks'], [2102, 'Indigenous affairs'], [2103, 'Public lands'], [2104, 'Water resources'], [2105, 'Dependencies and territories'], [2199, 'Other']] },
  { code: 23, name: 'Culture', about: 'Arts, culture and heritage', crs: ['Arts, Culture, Religion', 'Social Sciences and History'],
    subs: [[2300, 'General']] },
];

/** The Congressional Research Service's 32 policy areas (congress.gov), each bill's single main topic. */
export const CRS: string[] = ['Agriculture and Food', 'Animals', 'Armed Forces and National Security', 'Arts, Culture, Religion',
  'Civil Rights and Liberties, Minority Issues', 'Commerce', 'Congress', 'Crime and Law Enforcement', 'Economics and Public Finance',
  'Education', 'Emergency Management', 'Energy', 'Environmental Protection', 'Families', 'Finance and Financial Sector',
  'Foreign Trade and International Finance', 'Government Operations and Politics', 'Health', 'Housing and Community Development',
  'Immigration', 'International Affairs', 'Labor and Employment', 'Law', 'Native Americans', 'Public Lands and Natural Resources',
  'Science, Technology, Communications', 'Social Sciences and History', 'Social Welfare', 'Sports and Recreation', 'Taxation',
  'Transportation and Public Works', 'Water Resources Development'];

export const capTopic = (code: number) => CAP.find(t => t.code === Math.floor(code / 100) || t.subs.some(([c]) => c === code));
export const capSub = (code: number): [number, string] | undefined => CAP.flatMap(t => t.subs).find(([c]) => c === code);
export const capLabel = (code: number) => { const s = capSub(code), t = capTopic(code); return s && t ? `${t.name} › ${s[1]} (${code})` : String(code); };
