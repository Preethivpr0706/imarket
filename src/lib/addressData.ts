// Address data for Indian states, cities, districts, and pincodes

export type StateData = {
  name: string;
  cities: {
    name: string;
    districts: {
      name: string;
      pincodes: string[];
    }[];
  }[];
};

export const indianStates: StateData[] = [
  {
    name: "Tamil Nadu",
    cities: [
      {
        name: "Chennai",
        districts: [
          {
            name: "Chennai Central",
            pincodes: ["600001", "600002", "600003", "600004", "600005"],
          },
          {
            name: "Chennai North",
            pincodes: ["600006", "600007", "600008", "600009", "600010"],
          },
          {
            name: "Chennai South",
            pincodes: ["600011", "600012", "600013", "600014", "600015"],
          },
        ],
      },
      {
        name: "Coimbatore",
        districts: [
          {
            name: "Coimbatore North",
            pincodes: ["641001", "641002", "641003"],
          },
          {
            name: "Coimbatore South",
            pincodes: ["641004", "641005", "641006"],
          },
        ],
      },
      {
        name: "Madurai",
        districts: [
          {
            name: "Madurai Central",
            pincodes: ["625001", "625002", "625003"],
          },
        ],
      },
    ],
  },
  {
    name: "Maharashtra",
    cities: [
      {
        name: "Mumbai",
        districts: [
          {
            name: "Mumbai Central",
            pincodes: ["400001", "400002", "400003", "400004", "400005"],
          },
          {
            name: "Mumbai North",
            pincodes: ["400006", "400007", "400008"],
          },
          {
            name: "Mumbai South",
            pincodes: ["400009", "400010", "400011"],
          },
        ],
      },
      {
        name: "Pune",
        districts: [
          {
            name: "Pune Central",
            pincodes: ["411001", "411002", "411003"],
          },
        ],
      },
    ],
  },
  {
    name: "Karnataka",
    cities: [
      {
        name: "Bangalore",
        districts: [
          {
            name: "Bangalore Central",
            pincodes: ["560001", "560002", "560003", "560004", "560005"],
          },
          {
            name: "Bangalore North",
            pincodes: ["560006", "560007", "560008"],
          },
        ],
      },
    ],
  },
  {
    name: "Delhi",
    cities: [
      {
        name: "New Delhi",
        districts: [
          {
            name: "Central Delhi",
            pincodes: ["110001", "110002", "110003"],
          },
          {
            name: "North Delhi",
            pincodes: ["110004", "110005", "110006"],
          },
          {
            name: "South Delhi",
            pincodes: ["110007", "110008", "110009"],
          },
        ],
      },
    ],
  },
  {
    name: "Gujarat",
    cities: [
      {
        name: "Ahmedabad",
        districts: [
          {
            name: "Ahmedabad Central",
            pincodes: ["380001", "380002", "380003"],
          },
        ],
      },
    ],
  },
  {
    name: "West Bengal",
    cities: [
      {
        name: "Kolkata",
        districts: [
          {
            name: "Kolkata Central",
            pincodes: ["700001", "700002", "700003"],
          },
        ],
      },
    ],
  },
];

export function getStates(): string[] {
  return indianStates.map((s) => s.name);
}

export function getCitiesByState(stateName: string): string[] {
  const state = indianStates.find((s) => s.name === stateName);
  return state ? state.cities.map((c) => c.name) : [];
}

export function getDistrictsByCity(stateName: string, cityName: string): string[] {
  const state = indianStates.find((s) => s.name === stateName);
  if (!state) return [];
  const city = state.cities.find((c) => c.name === cityName);
  return city ? city.districts.map((d) => d.name) : [];
}

export function getPincodesByDistrict(
  stateName: string,
  cityName: string,
  districtName: string
): string[] {
  const state = indianStates.find((s) => s.name === stateName);
  if (!state) return [];
  const city = state.cities.find((c) => c.name === cityName);
  if (!city) return [];
  const district = city.districts.find((d) => d.name === districtName);
  return district ? district.pincodes : [];
}

