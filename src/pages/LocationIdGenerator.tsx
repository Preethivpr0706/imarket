import { useState, useEffect, useMemo } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { createLocationAddress } from "@/lib/inMemoryStore";
import { MapPin, CheckCircle2, LocateFixed, Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getStates, getCitiesByState, getDistrictsByCity, getPincodesByDistrict } from "@/lib/addressData";

type NominatimAddress = {
  house_number?: string;
  road?: string;
  neighbourhood?: string;
  suburb?: string;
  city?: string;
  town?: string;
  village?: string;
  state_district?: string;
  county?: string;
  state?: string;
  postcode?: string;
  country?: string;
};

const LocationIdGenerator = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    address1: "",
    address2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
    latitude: "",
    longitude: "",
  });
  const [mapCenter, setMapCenter] = useState<[number, number]>([40.7128, -74.0060]); // Default: New York
  const [locationId, setLocationId] = useState<string | null>(null);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedPincode, setSelectedPincode] = useState("");
  const stateOptions = useMemo(() => getStates(), []);
  const cityOptions = useMemo(() => (selectedState ? getCitiesByState(selectedState) : []), [selectedState]);
  const districtOptions = useMemo(
    () => (selectedState && selectedCity ? getDistrictsByCity(selectedState, selectedCity) : []),
    [selectedState, selectedCity]
  );
  const pincodeOptions = useMemo(
    () =>
      selectedState && selectedCity && selectedDistrict
        ? getPincodesByDistrict(selectedState, selectedCity, selectedDistrict)
        : [],
    [selectedState, selectedCity, selectedDistrict]
  );
  const nominatimRequestOptions = useMemo(
    () => ({
      headers: {
        "User-Agent": "GlobalShipHub/1.0 (https://globalshiphub.com)",
        "Accept-Language": "en",
      },
    }),
    []
  );

  const composeAddressLine = (address: NominatimAddress) => {
    const segments = [address.house_number, address.road, address.neighbourhood || address.suburb].filter(Boolean);
    return segments.join(", ");
  };

  const syncDropdownSelections = (
    stateName?: string,
    cityName?: string,
    districtName?: string,
    postalCode?: string
  ) => {
    if (stateName) {
      const matchedState = stateOptions.find((state) => state.toLowerCase() === stateName.toLowerCase());
      if (matchedState) {
        setSelectedState((prev) => (prev === matchedState ? prev : matchedState));
        if (cityName) {
          const matchedCity = getCitiesByState(matchedState).find(
            (city) => city.toLowerCase() === cityName.toLowerCase()
          );
          if (matchedCity) {
            setSelectedCity((prev) => (prev === matchedCity ? prev : matchedCity));
            if (districtName) {
              const matchedDistrict = getDistrictsByCity(matchedState, matchedCity).find(
                (district) => district.toLowerCase() === districtName.toLowerCase()
              );
              if (matchedDistrict) {
                setSelectedDistrict((prev) => (prev === matchedDistrict ? prev : matchedDistrict));
                if (postalCode) {
                  const matchedPincode = getPincodesByDistrict(matchedState, matchedCity, matchedDistrict).find(
                    (code) => code === postalCode
                  );
                  if (matchedPincode) {
                    setSelectedPincode((prev) => (prev === matchedPincode ? prev : matchedPincode));
                  }
                }
              }
            }
          }
        }
      }
    }
  };

  const applyAddressDetails = (address?: NominatimAddress) => {
    if (!address) return;
    const inferredState = address.state ?? "";
    const inferredCity = address.city ?? address.town ?? address.village ?? "";
    const inferredDistrict = address.suburb ?? address.county ?? address.state_district ?? "";
    const inferredPostal = address.postcode ?? "";
    const inferredCountry = address.country ?? "";
    const inferredAddress1 = composeAddressLine(address);

    setFormData((prev) => ({
      ...prev,
      address1: inferredAddress1 || prev.address1,
      city: inferredCity || prev.city,
      state: inferredState || prev.state,
      postalCode: inferredPostal || prev.postalCode,
      country: inferredCountry || prev.country || "India",
    }));

    syncDropdownSelections(inferredState, inferredCity, inferredDistrict, inferredPostal);
  };

  const handleStateSelect = (value: string) => {
    setSelectedState(value);
    setSelectedCity("");
    setSelectedDistrict("");
    setSelectedPincode("");
    setFormData((prev) => ({
      ...prev,
      state: value,
      city: "",
      postalCode: "",
    }));
  };

  const handleCitySelect = (value: string) => {
    setSelectedCity(value);
    setSelectedDistrict("");
    setSelectedPincode("");
    setFormData((prev) => ({
      ...prev,
      city: value,
      postalCode: "",
    }));
  };

  const handleDistrictSelect = (value: string) => {
    setSelectedDistrict(value);
    setSelectedPincode("");
    setFormData((prev) => ({
      ...prev,
      address1: prev.address1 || value,
    }));
  };

  const handlePincodeSelect = (value: string) => {
    setSelectedPincode(value);
    setFormData((prev) => ({
      ...prev,
      postalCode: value,
    }));
  };

  // Update map center when coordinates change
  useEffect(() => {
    if (formData.latitude && formData.longitude) {
      const lat = parseFloat(formData.latitude);
      const lon = parseFloat(formData.longitude);
      if (!isNaN(lat) && !isNaN(lon)) {
        setMapCenter([lat, lon]);
      }
    }
  }, [formData.latitude, formData.longitude]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleGeocode = async () => {
    const addressParts = [
      formData.address1,
      formData.address2,
      formData.city,
      formData.state,
      formData.postalCode,
      formData.country || "India",
    ].filter(Boolean);

    if (addressParts.length === 0) {
      toast.error("Please fill in at least the city/state before geocoding.");
      return;
    }

    const address = addressParts.join(", ");
    setIsGeocoding(true);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=1&q=${encodeURIComponent(
          address
        )}`,
        nominatimRequestOptions
      );
      const data = await response.json();

      if (Array.isArray(data) && data.length > 0) {
        const result = data[0];
        const lat = parseFloat(result.lat);
        const lon = parseFloat(result.lon);
        if (!isNaN(lat) && !isNaN(lon)) {
          setFormData((prev) => ({
            ...prev,
            latitude: lat.toString(),
            longitude: lon.toString(),
          }));
          applyAddressDetails(result.address);
          setMapCenter([lat, lon]);
          toast.success("Address geocoded successfully!");
        } else {
          toast.error("Received invalid coordinates from geocode service.");
        }
      } else {
        toast.error("Could not find coordinates for the provided details.");
      }
    } catch (error) {
      toast.error("Error geocoding address. You can enter coordinates manually.");
    } finally {
      setIsGeocoding(false);
    }
  };

  const reverseGeocode = async (latitude: number, longitude: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&lat=${latitude}&lon=${longitude}`,
        nominatimRequestOptions
      );
      const data = await response.json();
      if (data?.address) {
        applyAddressDetails(data.address);
      }
    } catch (error) {
      toast.error("Unable to fetch address for the detected location.");
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported in this browser.");
      return;
    }
    setIsDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setFormData((prev) => ({
          ...prev,
          latitude: latitude.toString(),
          longitude: longitude.toString(),
        }));
        setMapCenter([latitude, longitude]);
        await reverseGeocode(latitude, longitude);
        toast.success("Detected current location.");
        setIsDetectingLocation(false);
      },
      (error) => {
        const reason =
          error.code === error.PERMISSION_DENIED
            ? "Location permission denied."
            : "Unable to detect current location.";
        toast.error(reason);
        setIsDetectingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  };

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // This is a simplified version - in a real app, you'd use a proper map library
    // For now, we'll use manual coordinate entry or geocoding
    toast.info("Click 'Geocode Address' to get coordinates from your address");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.latitude || !formData.longitude) {
      toast.error("Please geocode the address or enter coordinates manually");
      return;
    }

    const newLocation = createLocationAddress({
      address1: formData.address1,
      address2: formData.address2,
      city: formData.city,
      state: formData.state,
      postalCode: formData.postalCode,
      country: formData.country,
      latitude: parseFloat(formData.latitude),
      longitude: parseFloat(formData.longitude),
    });

    setLocationId(newLocation.id);
    toast.success(`Location ID created: ${newLocation.id}`);
  };

  const handleUseLocationId = () => {
    if (locationId) {
      // Store in sessionStorage to pass back to registration
      sessionStorage.setItem('selectedLocationId', locationId);
      navigate(-1); // Go back to previous page
    }
  };

  if (locationId) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container py-16">
          <div className="max-w-2xl mx-auto">
            <Card className="shadow-elevated">
              <CardHeader className="text-center">
                <CheckCircle2 className="h-16 w-16 text-success mx-auto mb-4" />
                <CardTitle className="text-2xl">Location ID Created!</CardTitle>
                <CardDescription>Your unique location identifier has been generated</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-muted/50 p-6 rounded-lg text-center">
                  <Label className="text-sm text-muted-foreground mb-2 block">Your Location ID</Label>
                  <div className="text-3xl font-bold text-primary">{locationId}</div>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Address Details</Label>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <div>{formData.address1}</div>
                    {formData.address2 && <div>{formData.address2}</div>}
                    <div>{formData.city}, {formData.state} {formData.postalCode}</div>
                    <div>{formData.country}</div>
                    <div className="mt-2 text-xs">
                      Coordinates: {formData.latitude}, {formData.longitude}
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button onClick={handleUseLocationId} className="flex-1">
                    Use This Location ID
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => {
                      setLocationId(null);
                      setFormData({
                        address1: "",
                        address2: "",
                        city: "",
                        state: "",
                        postalCode: "",
                        country: "",
                        latitude: "",
                        longitude: "",
                      });
                    }}
                    className="flex-1"
                  >
                    Create Another
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container py-16">
        <div className="max-w-4xl mx-auto">
          <Card className="shadow-elevated">
            <CardHeader className="text-center">
              <MapPin className="h-8 w-8 text-primary mx-auto mb-2" />
              <CardTitle className="text-2xl">Create Location ID</CardTitle>
              <CardDescription>
                Enter your address and locate it on the map to generate a unique location identifier
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Address Information</h3>
                  
                  <div className="space-y-2">
                    <Label htmlFor="address1">Address Line 1 *</Label>
                    <Input
                      id="address1"
                      name="address1"
                      value={formData.address1}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address2">Address Line 2</Label>
                    <Input
                      id="address2"
                      name="address2"
                      value={formData.address2}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city">City *</Label>
                      <Input
                        id="city"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="state">State/Province *</Label>
                      <Input
                        id="state"
                        name="state"
                        value={formData.state}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="postalCode">Postal Code *</Label>
                      <Input
                        id="postalCode"
                        name="postalCode"
                        value={formData.postalCode}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="country">Country *</Label>
                      <Input
                        id="country"
                        name="country"
                        value={formData.country}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-3 rounded-lg border p-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">Quick Fill (Indian presets)</Label>
                      <span className="text-xs text-muted-foreground">Optional</span>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground">State</Label>
                        <Select value={selectedState} onValueChange={handleStateSelect}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select state" />
                          </SelectTrigger>
                          <SelectContent>
                            {stateOptions.map((state) => (
                              <SelectItem key={state} value={state}>
                                {state}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground">City</Label>
                        <Select
                          value={selectedCity}
                          onValueChange={handleCitySelect}
                          disabled={!selectedState}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={selectedState ? "Select city" : "Select state first"} />
                          </SelectTrigger>
                          <SelectContent>
                            {cityOptions.map((city) => (
                              <SelectItem key={city} value={city}>
                                {city}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground">District</Label>
                        <Select
                          value={selectedDistrict}
                          onValueChange={handleDistrictSelect}
                          disabled={!selectedCity}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={selectedCity ? "Select district" : "Select city first"} />
                          </SelectTrigger>
                          <SelectContent>
                            {districtOptions.map((district) => (
                              <SelectItem key={district} value={district}>
                                {district}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground">Pincode</Label>
                        <Select
                          value={selectedPincode}
                          onValueChange={handlePincodeSelect}
                          disabled={!selectedDistrict}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={selectedDistrict ? "Select pincode" : "Select district first"} />
                          </SelectTrigger>
                          <SelectContent>
                            {pincodeOptions.map((pincode) => (
                              <SelectItem key={pincode} value={pincode}>
                                {pincode}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Selecting from the presets automatically fills the address fields above.
                    </p>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleGeocode}
                      disabled={isGeocoding}
                      className="w-full"
                    >
                      {isGeocoding ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Geocoding…
                        </>
                      ) : (
                        <>
                          <MapPin className="h-4 w-4 mr-2" />
                          Geocode Address
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={handleUseCurrentLocation}
                      disabled={isDetectingLocation}
                      className="w-full"
                    >
                      {isDetectingLocation ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Detecting…
                        </>
                      ) : (
                        <>
                          <LocateFixed className="h-4 w-4 mr-2" />
                          Use Current Location
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Map Location</h3>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="latitude">Latitude *</Label>
                      <Input
                        id="latitude"
                        name="latitude"
                        type="number"
                        step="any"
                        value={formData.latitude}
                        onChange={handleChange}
                        placeholder="e.g., 40.7128"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="longitude">Longitude *</Label>
                      <Input
                        id="longitude"
                        name="longitude"
                        type="number"
                        step="any"
                        value={formData.longitude}
                        onChange={handleChange}
                        placeholder="e.g., -74.0060"
                        required
                      />
                    </div>
                  </div>

                  {/* Simple map display using OpenStreetMap */}
                  <div className="space-y-2">
                    <Label>Map Preview</Label>
                    <div 
                      className="w-full h-64 border rounded-lg overflow-hidden bg-muted/30 relative"
                      onClick={handleMapClick}
                    >
                      <iframe
                        width="100%"
                        height="100%"
                        frameBorder="0"
                        scrolling="no"
                        marginHeight={0}
                        marginWidth={0}
                        src={`https://www.openstreetmap.org/export/embed.html?bbox=${mapCenter[1] - 0.01},${mapCenter[0] - 0.01},${mapCenter[1] + 0.01},${mapCenter[0] + 0.01}&layer=mapnik&marker=${mapCenter[0]},${mapCenter[1]}`}
                        className="pointer-events-none"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/5">
                        <div className="text-center p-4 bg-background/90 rounded-lg">
                          <MapPin className="h-6 w-6 text-primary mx-auto mb-2" />
                          <p className="text-sm text-muted-foreground">
                            {formData.latitude && formData.longitude 
                              ? `Location: ${formData.latitude}, ${formData.longitude}`
                              : "Click 'Geocode Address' to locate on map"}
                          </p>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Map shows approximate location. Use "Geocode Address" to automatically get coordinates.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button type="submit" className="flex-1">
                    Generate Location ID
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => navigate(-1)} 
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default LocationIdGenerator;

