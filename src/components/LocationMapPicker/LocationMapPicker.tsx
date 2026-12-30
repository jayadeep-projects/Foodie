import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { createPortal } from 'react-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Check,
  Loader2,
  LocateFixed,
  MapPin,
  Maximize2,
  Minimize2,
  Search,
} from 'lucide-react';
import './LocationMapPicker.css';

export interface SelectedMapLocation {
  id: string;
  city: string;
  area: string;
  pincode: string;
  lat: number;
  lng: number;
  label?: string;
}

interface LocationMapPickerProps {
  initialLocation: {
    lat: number;
    lng: number;
    area: string;
    city: string;
    pincode: string;
  };
  onConfirm: (location: SelectedMapLocation) => void;
}

interface NominatimAddress {
  road?: string;
  neighbourhood?: string;
  suburb?: string;
  city_district?: string;
  city?: string;
  town?: string;
  village?: string;
  state_district?: string;
  postcode?: string;
}

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
  address?: NominatimAddress;
}

function createPinIcon(): L.DivIcon {
  return L.divIcon({
    className: 'foodie-map-pin',
    html: `<div class="foodie-map-pin__marker"><span></span></div>`,
    iconSize: [28, 36],
    iconAnchor: [14, 34],
  });
}

function parseAddressParts(
  address: NominatimAddress | undefined,
  fallbackDisplay: string
): { area: string; city: string; pincode: string } {
  const area =
    address?.neighbourhood ||
    address?.suburb ||
    address?.road ||
    address?.city_district ||
    fallbackDisplay.split(',')[0]?.trim() ||
    'Pinned Location';
  const city =
    address?.city ||
    address?.town ||
    address?.village ||
    address?.state_district ||
    'Bengaluru';
  const pincode = address?.postcode?.trim() || '560001';
  return { area, city, pincode };
}

/**
 * Interactive OpenStreetMap picker with a dedicated portal-rendered full-screen
 * map view so parent `backdrop-filter` / `z-index` contexts (like the sticky
 * Navbar) never clip the modal or cause blank white tiles.
 */
export function LocationMapPicker({
  initialLocation,
  onConfirm,
}: LocationMapPickerProps) {
  const compactContainerRef = useRef<HTMLDivElement>(null);
  const compactMapRef = useRef<L.Map | null>(null);
  const compactMarkerRef = useRef<L.Marker | null>(null);

  const fullContainerRef = useRef<HTMLDivElement>(null);
  const fullMapRef = useRef<L.Map | null>(null);
  const fullMarkerRef = useRef<L.Marker | null>(null);

  const [searchText, setSearchText] = useState<string>('');
  const [pendingLocation, setPendingLocation] = useState<SelectedMapLocation>({
    id: `map-${initialLocation.lat.toFixed(4)}-${initialLocation.lng.toFixed(4)}`,
    city: initialLocation.city,
    area: initialLocation.area,
    pincode: initialLocation.pincode,
    lat: initialLocation.lat,
    lng: initialLocation.lng,
    label: 'Map Pin',
  });
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const reverseGeocode = async (lat: number, lng: number) => {
    setIsSearching(true);
    setStatusMessage('Resolving pinned location...');
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Reverse lookup failed');
      const data = (await response.json()) as NominatimResult;
      const parts = parseAddressParts(data.address, data.display_name || '');
      setPendingLocation({
        id: `map-${lat.toFixed(4)}-${lng.toFixed(4)}`,
        city: parts.city,
        area: parts.area,
        pincode: parts.pincode,
        lat,
        lng,
        label: 'Map Pin',
      });
      setStatusMessage(null);
    } catch {
      setPendingLocation({
        id: `map-${lat.toFixed(4)}-${lng.toFixed(4)}`,
        city: initialLocation.city,
        area: `Pinned (${lat.toFixed(3)}, ${lng.toFixed(3)})`,
        pincode: initialLocation.pincode,
        lat,
        lng,
        label: 'Map Pin',
      });
      setStatusMessage('Tap "Use location" to save this map pin.');
    } finally {
      setIsSearching(false);
    }
  };

  // Compact dropdown map instance
  useEffect(() => {
    if (!compactContainerRef.current || compactMapRef.current) return;

    const map = L.map(compactContainerRef.current, {
      center: [pendingLocation.lat, pendingLocation.lng],
      zoom: 13,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([pendingLocation.lat, pendingLocation.lng], {
      icon: createPinIcon(),
      draggable: true,
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      void reverseGeocode(pos.lat, pos.lng);
    });

    map.on('click', (event: L.LeafletMouseEvent) => {
      const { lat, lng } = event.latlng;
      marker.setLatLng([lat, lng]);
      void reverseGeocode(lat, lng);
    });

    compactMapRef.current = map;
    compactMarkerRef.current = marker;

    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 100);
    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      compactMapRef.current = null;
      compactMarkerRef.current = null;
    };
  }, []);

  // Dedicated full-screen portal map instance (always sized cleanly on document.body!)
  useEffect(() => {
    if (!isExpanded || !fullContainerRef.current) return;

    const map = L.map(fullContainerRef.current, {
      center: [pendingLocation.lat, pendingLocation.lng],
      zoom: 14,
      zoomControl: true,
      scrollWheelZoom: true,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([pendingLocation.lat, pendingLocation.lng], {
      icon: createPinIcon(),
      draggable: true,
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      void reverseGeocode(pos.lat, pos.lng);
    });

    map.on('click', (event: L.LeafletMouseEvent) => {
      const { lat, lng } = event.latlng;
      marker.setLatLng([lat, lng]);
      void reverseGeocode(lat, lng);
    });

    fullMapRef.current = map;
    fullMarkerRef.current = marker;

    const t1 = window.setTimeout(() => map.invalidateSize(), 80);
    const t2 = window.setTimeout(() => map.invalidateSize(), 260);

    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setIsExpanded(false);
      }
    };
    window.addEventListener('keydown', handleEsc, true);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('keydown', handleEsc, true);
      map.remove();
      fullMapRef.current = null;
      fullMarkerRef.current = null;
    };
  }, [isExpanded]);

  // Keep both maps synchronized with pendingLocation pin
  useEffect(() => {
    if (compactMapRef.current && compactMarkerRef.current) {
      compactMapRef.current.setView([pendingLocation.lat, pendingLocation.lng], 13, {
        animate: false,
      });
      compactMarkerRef.current.setLatLng([pendingLocation.lat, pendingLocation.lng]);
    }
    if (fullMapRef.current && fullMarkerRef.current) {
      fullMapRef.current.setView([pendingLocation.lat, pendingLocation.lng], 14, {
        animate: false,
      });
      fullMarkerRef.current.setLatLng([pendingLocation.lat, pendingLocation.lng]);
    }
  }, [pendingLocation.lat, pendingLocation.lng]);

  // Update pendingLocation when parent preset location changes
  useEffect(() => {
    setPendingLocation({
      id: `map-${initialLocation.lat.toFixed(4)}-${initialLocation.lng.toFixed(4)}`,
      city: initialLocation.city,
      area: initialLocation.area,
      pincode: initialLocation.pincode,
      lat: initialLocation.lat,
      lng: initialLocation.lng,
      label: 'Map Pin',
    });
  }, [
    initialLocation.lat,
    initialLocation.lng,
    initialLocation.city,
    initialLocation.area,
    initialLocation.pincode,
  ]);

  const handleSearchOnMap = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchText.trim();
    if (!query) return;

    setIsSearching(true);
    setStatusMessage('Searching on map...');

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=1&q=${encodeURIComponent(
        query
      )}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Search failed');
      const results = (await response.json()) as NominatimResult[];

      if (results.length === 0) {
        setPendingLocation((prev) => ({
          ...prev,
          id: `custom-${Date.now()}`,
          area: query,
          label: 'Custom',
        }));
        setStatusMessage(
          'Exact pin not found — you can still use this typed address.'
        );
        return;
      }

      const first = results[0];
      const lat = Number.parseFloat(first.lat);
      const lng = Number.parseFloat(first.lon);
      const parts = parseAddressParts(first.address, first.display_name || query);

      setPendingLocation({
        id: `map-${lat.toFixed(4)}-${lng.toFixed(4)}`,
        city: parts.city,
        area: parts.area,
        pincode: parts.pincode,
        lat,
        lng,
        label: 'Map Pin',
      });
      setStatusMessage(null);
    } catch {
      setPendingLocation((prev) => ({
        ...prev,
        id: `custom-${Date.now()}`,
        area: query,
        label: 'Custom',
      }));
      setStatusMessage('Map search unavailable — saved your typed location locally.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleUseCurrentGps = () => {
    if (!navigator.geolocation) {
      setStatusMessage('Geolocation is not supported in this browser.');
      return;
    }
    setIsSearching(true);
    setStatusMessage('Detecting your location...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        void reverseGeocode(latitude, longitude);
      },
      () => {
        setIsSearching(false);
        setStatusMessage(
          'Location permission denied. Click directly on the map.'
        );
      },
      { timeout: 8000 }
    );
  };

  const renderControls = (expandedView: boolean) => (
    <>
      <div className="map-picker__header">
        <span className="map-picker__title">
          <MapPin size={14} /> Pin your delivery location
        </span>
        <div className="map-picker__header-actions">
          <button
            type="button"
            className="map-picker__gps-btn"
            onClick={handleUseCurrentGps}
            title="Use current GPS location"
          >
            <LocateFixed size={13} /> Locate me
          </button>
          <button
            type="button"
            className="map-picker__expand-btn"
            onClick={() => setIsExpanded(!expandedView)}
            aria-label={expandedView ? 'Close full map' : 'Open full map'}
          >
            {expandedView ? (
              <>
                <Minimize2 size={13} /> Close map
              </>
            ) : (
              <>
                <Maximize2 size={13} /> Full map
              </>
            )}
          </button>
        </div>
      </div>

      <form
        className="map-picker__search"
        onSubmit={(e) => void handleSearchOnMap(e)}
      >
        <Search size={14} className="map-picker__search-icon" aria-hidden="true" />
        <input
          type="text"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          placeholder="Enter area, street or landmark..."
          aria-label="Enter location on map"
        />
        <button
          type="submit"
          className="map-picker__search-btn"
          disabled={isSearching}
        >
          {isSearching ? <Loader2 size={14} className="spin" /> : 'Find'}
        </button>
      </form>
    </>
  );

  const renderConfirmRow = () => (
    <>
      {statusMessage && <p className="map-picker__status">{statusMessage}</p>}
      <div className="map-picker__confirm-row">
        <div className="map-picker__selected">
          <strong>{pendingLocation.area}</strong>
          <span>
            {pendingLocation.city} · {pendingLocation.pincode}
          </span>
        </div>
        <button
          type="button"
          className="btn btn-primary map-picker__confirm-btn"
          onClick={() => {
            setIsExpanded(false);
            onConfirm(pendingLocation);
          }}
        >
          <Check size={14} /> Use location
        </button>
      </div>
    </>
  );

  return (
    <>
      <div className="map-picker">
        {renderControls(false)}
        <div
          className="map-picker__canvas"
          ref={compactContainerRef}
          aria-label="Interactive delivery location map"
        />
        {renderConfirmRow()}
      </div>

      {/* Portal full-screen modal directly onto document.body so Navbar never clips it */}
      {isExpanded &&
        createPortal(
          <div
            className="map-picker-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Full screen delivery location map"
            onMouseDown={() => setIsExpanded(false)}
          >
            <div
              className="map-picker map-picker--expanded"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
            >
              {renderControls(true)}
              <div
                className="map-picker__canvas map-picker__canvas--expanded"
                ref={fullContainerRef}
                aria-label="Full screen interactive delivery location map"
              />
              {renderConfirmRow()}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
