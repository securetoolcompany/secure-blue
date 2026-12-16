import images from "./product-images.json";
import specsData from "./product-specs.json";
import galleryData from "./product-gallery.json";
import mcci from "./mcci-products.json";

export type Variant = {
  id: number;
  title: string;
  options: string[];
  sku: string;
  mcciPrice: number;
  price: number;
  available: boolean;
  inventory: number;
  image: string | null;
};

export type Block =
  | { t: "h"; text: string }
  | { t: "p"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "table"; rows: string[][] };

type McciEntry = {
  options: { name: string; values: string[] }[];
  variants: Variant[];
  gallery: string[];
  content: Block[];
	docs?: { label: string; url: string }[];
};

export type Product = {
  slug: string;
  line: string;
  name: string;
  displayName: string;
  type: string;
  description: string;
  price: number;
  hasRange: boolean;
  soldOut: boolean;
  imageSource: string | null;
  image: string | null;
  gallery: string[];
  specs: string[];
  options: { name: string; values: string[] }[];
  variants: Variant[];
  content: Block[];
  docs: { label: string; url: string }[];
};

type Row = [string, string, string, number, string | null, boolean?];

const M = "https://store.mcci.com/products/";

const rows: Row[] = [
  ["LeakStop", "Milesight Solenoid Valve Controller UC511/UC512", "LoRaWAN solenoid valve controller; opens/closes water valves remotely or on a schedule and reports status.", 350.0, M + "solenoid-valve-controller-uc51x"],
  ["LeakStop", "Milesight Mini Leak Detection Sensor WS303", "Compact battery LoRaWAN water-leak sensor with probe for floors, under sinks and equipment.", 122.5, M + "mini-leak-detection-sensor-ws303"],
  ["LeakStop", "Milesight Spot Leakage Detection Sensor EM300-SLD", "LoRaWAN spot leak sensor; detects water at a single point and reports via uplink.", 157.5, M + "milesight-spot-leakage-detection-sensor-em300-sld"],
  ["LeakStop", "Milesight Zone Leakage Detection Sensor EM300-ZLD", "LoRaWAN zone leak sensor with a rope cable that detects water along a whole area.", 210.0, M + "milesight-zone-leakage-detection-sensor-em300-zld"],
  ["LeakStop", "Milesight Membrane Leakage Detection Sensor EM300-MLD", "LoRaWAN membrane leak sensor for flat-surface leaks under tanks, coolers and floors.", 183.75, M + "membrane-leakage-detection-sensor-em300-mld"],
  ["LeakStop", "Milesight Pipe Pressure Sensor EM500-PP", "LoRaWAN pipe pressure sensor; flags pressure drops and flow anomalies in water lines.", 577.5, M + "milesight-uc500-pp-series-pipe-pressure-sensor"],
  ["Environ. Sensors", "Milesight Temp & Humidity Sensor EM300-TH", "LoRaWAN temperature and humidity sensor for rooms, equipment and cold storage.", 113.75, M + "milesight-environment-monitoring-sensor-em300-th"],
  ["Environ. Sensors", "Milesight Temp & Humidity Sensor EM320-TH", "Compact LoRaWAN temperature and humidity sensor with an easy-install form factor.", 122.5, M + "milesight-temperature-humidity-sensor-em320-th"],
  ["Environ. Sensors", "Milesight Soil Conductivity Sensor EM500-SMTC", "LoRaWAN soil sensor measuring moisture, temperature and electrical conductivity for irrigation.", 1085.0, M + "milesight-em500-smtc-soil-conductivity-sensor"],
  ["Environ. Sensors", "Milesight IoT Weather Station WTS Series", "LoRaWAN weather station (wind, rain, temperature, humidity, pressure) for site conditions.", 2712.5, M + "milesight-iot-weather-station-wts-series"],
  ["Smart Irrigation", "Milesight IoT Controller UC300 Series", "Programmable LoRaWAN IoT controller with I/O to read sensors and drive pumps and valves.", 306.25, M + "milesight-lorawan-4g-iot-controller-uc300"],
  ["Smart Irrigation", "Milesight IoT Controller UC500 Series", "LoRaWAN controller with analog/digital inputs and outputs for field equipment and sensors.", 350.0, M + "milesight-uc500-series-iot-controller"],
  ["Smart Irrigation", "Milesight IoT Controller UC100 Series", "Low-cost LoRaWAN data logger that converts wired sensor signals (RS485, analog) to wireless.", 113.75, M + "milesight-modbus-to-lorawan-iot-controller-uc100"],
  ["Smart Irrigation", "Milesight Solar Panel CSOX for UC501", "Solar panel accessory that powers the UC501 controller for off-grid sites.", 52.5, M + "milesight-solar-panel-acc-sopan-for-uc501"],
  ["LoRaWAN network", "Milesight UG65 Semi-industrial Gateway", "Semi-industrial LoRaWAN gateway with Ethernet/Wi-Fi/LTE options; the best-selling gateway.", 818.13, M + "milesight-ug65-semi-industrial-lorawan-gateway"],
  ["LoRaWAN network", "Milesight Outdoor Gateway UG67", "Outdoor IP67 LoRaWAN gateway with PoE and cellular for site-wide coverage.", 1421.88, M + "milesight-outdoor-lorawan-gateway-ug67"],
  ["LoRaWAN network", "Milesight Industrial Gateway UG56", "Compact industrial LoRaWAN gateway for small to mid-size deployments.", 507.5, M + "milesight-industrial-lorawan-gateway-ug56"],
  ["LoRaWAN network", "Advantech Industrial Gateway WISE-6610", "Advantech industrial LoRaWAN gateway for building and factory IoT networks.", 915.6, M + "advantech-wise-6610"],
  ["LoRaWAN network", "Milesight GA01 External LoRa Antenna", "External LoRa antenna that extends gateway range and signal quality.", 122.5, M + "milesight-ga01"],
  ["Early Fire Detection", "Nexelec VIGAS Natural Gas Alarm", "Nexelec LoRaWAN natural-gas alarm for facility safety monitoring.", 155.75, M + "nexelec-k987gl"],
  ["Early Fire Detection", "Milesight Residential Gas Detector GS101", "LoRaWAN residential gas detector with alarm and remote reporting.", 183.75, M + "residential-gas-detector-gs101-1", true],
  ["Water monitoring", "Milesight Submersible Water Level Sensor EM500-SWL", "LoRaWAN submersible hydrostatic level sensor for tanks, cisterns and wells.", 735.0, M + "milesight-uc500-swl-submersible-water-level-sensor"],
  ["Water monitoring", "Milesight Submersible Level Probe L010-4846W", "Replacement submersible level probe for the EM500-SWL.", 525.0, M + "milesight-l010-4846w"],
  ["Water monitoring", "Milesight Radar Level Sensor EM410-RDL", "LoRaWAN radar level sensor for non-contact liquid level and distance measurement.", 656.25, M + "milesight-radar-distance-level-sensor-em410-rdl"],
  ["Water monitoring", "Milesight Radar Level Sensor EM411-RDL", "Higher-range LoRaWAN radar level sensor for larger tanks and basins.", 918.75, M + "milesight-em411-rdl"],
  ["Water monitoring", "Milesight Ultrasonic Level Sensor EM500-UDL", "Rugged outdoor LoRaWAN ultrasonic distance/level sensor for tanks and sumps.", 590.63, M + "milesight-em500-udl-ultrasonic-distance-level-sensor"],
  ["Water monitoring", "Milesight Ultrasonic Distance Sensor EM310-UDL", "Compact LoRaWAN ultrasonic distance sensor for tank level and fill monitoring.", 245.0, M + "milesight-ultrasonic-distance-sensor-em310-udl"],
  ["Water monitoring", "Milesight Smart Fill Level Sensor WS201", "LoRaWAN fill-level sensor for bins and containers; reports how full they are.", 113.75, M + "smart-fill-level-monitoring-sensor-ws201"],
  ["Water monitoring", "Milesight Pulse Counter EM300-DI", "LoRaWAN pulse counter that reads water, gas or electric meters via pulse output.", 140.0, M + "milesight-pulse-counter-em300-di"],
  ["Water monitoring", "Milesight Capacitive Level Sensor EM300-CL", "LoRaWAN capacitive level sensor for liquid level detection.", 157.5, M + "milesight-capacitive-level-sensor-em300-cl", true],
  ["Cooling tower / facility", "Advantech Vibration Sensor WISE-2410", "Advantech LoRaWAN vibration sensor for predictive maintenance of pumps and fans.", 595.0, M + "advantech-wise-2410"],
  ["Cooling tower / facility", "Milesight Smart Current Transformer CT101/103/105", "LoRaWAN current transformer sensor for monitoring pump and motor current.", 183.75, M + "milesight-smart-current-transformer"],
  ["Cooling tower / facility", "Milesight Smart Current Transformer CT303/305/310", "Three-phase LoRaWAN current transformer sensor for larger equipment loads.", 297.5, M + "milesight-ct3xx"],
  ["Cooling tower / facility", "Milesight Smart Power Monitor Hub CTH01", "Hub that aggregates power-monitoring CT sensors for facility energy metering.", 875.0, M + "milesight-cth01"],
  ["Cooling tower / facility", "Milesight Industrial Temp Sensor EM500-PT100", "LoRaWAN industrial temperature sensor with PT100 probe for pipes and process fluids.", 341.25, M + "milesight-uc500-pt100-industrial-temperature-sensor"],
  ["Cooling tower / facility", "Milesight Tilt Sensor EM320-TILT", "LoRaWAN tilt sensor to detect movement of gates, doors, valves or structures.", 183.75, M + "milesight-tilt-sensor-em320-tilt"],
  ["Cooling tower / facility", "Milesight Tilt Sensor EM310-TILT", "Compact LoRaWAN tilt sensor to detect movement of gates, doors, valves or structures.", 166.25, M + "milesight-tilt-sensor-em310-tilt"],
  ["Off-grid power", "Milesight Ultra Low Power Solar Gateway SG50", "Ultra-low-power solar LoRaWAN gateway for remote, off-grid coverage.", 1999.38, M + "ultra-low-power-solar-lorawan-gateway-sg50"],
  ["Off-grid power", "Milesight S100B96 Solar Power System", "Solar power system for off-grid gateways and sensor sites.", 3430.0, M + "milesight-s100b96"],
  ["Off-grid power", "Milesight S100 Expansion Module", "Expansion module that adds capacity to the S100 solar system.", 691.25, M + "milesight-sa100"],
  ["Off-grid power", "Milesight Solar Power System Bracket", "Mounting bracket for the S100 solar power system.", 166.25, M + "milesight-bj-n"],
  ["Off-grid power", "Milesight Solar Panel S45", "Solar panel for powering outdoor Milesight gateways and devices.", 262.5, M + "solar-panel-s45"],
  ["Off-grid power", "Milesight Waterproof Enclosure Box GW01", "Waterproof enclosure box that protects gateways and electronics outdoors.", 35.0, M + "milesight-gw01"],
  ["Off-grid power", "Advantech ER14505 Li-SOCl2 Battery", "Li-SOCl2 AA battery used to power many LoRaWAN sensors.", 12.78, M + "advantech-1760002647-01"],
  ["HOA / hospitality", "CamThink NeoEyes NE101 Vision AI Camera", "CamThink low-power AI camera with image capture over LoRaWAN or cellular for visual monitoring.", 122.33, null],
  ["HOA / hospitality", "Milesight 4G Solar Security Camera Kit", "4G solar-powered security camera kit for remote sites without grid power.", 5328.75, M + "milesight-4g-solar-powered-security-camera-all-in-one-security-kit"],
  ["HOA / hospitality", "Milesight Smart Restroom iBox Kit", "Restroom monitoring kit combining occupancy, air quality and supply-level sensors.", 2012.5, M + "milesight-smart-restroom-ibox-kit"],
  ["HOA / hospitality", "Milesight Wireless Smart Thermostat WT401", "Wireless smart thermostat for HVAC control in buildings.", 328.13, M + "milesight-wt401"],
];

const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const noBrand = (s: string) =>
  s.replace(/\b(Milesight|Advantech|Nexelec|CamThink)\s+/gi, "").replace(/\s+/g, " ").trim();

const typeOf = (name: string) => {
  if (/gateway/i.test(name)) return "Gateway";
  if (/camera/i.test(name)) return "Camera";
  if (/kit/i.test(name)) return "Kit";
  if (/solar|battery|bracket|expansion|enclosure|antenna/i.test(name)) return "Power & Accessories";
  if (/controller|thermostat/i.test(name)) return "Controller";
  if (/alarm|detector|sensor|probe|counter|transformer|station|hub/i.test(name)) return "Sensor";
  return "Device";
};

const mcciData = mcci as unknown as Record<string, McciEntry>;

export const products: Product[] = rows.map(
  ([line, name, description, sheetPrice, imageSource, soldOut]) => {
    const m = imageSource ? mcciData[imageSource] : undefined;
    const variants = m?.variants ?? [];
    const prices = variants.map((v) => v.price);
    const price = prices.length ? Math.min(...prices) : sheetPrice;
    return {
      slug: slugify(noBrand(name)),
      line,
      name,
      displayName: noBrand(name),
      type: typeOf(name),
      description: noBrand(description),
      price,
      hasRange: prices.length > 1 && Math.max(...prices) > Math.min(...prices),
      soldOut: !!soldOut || (variants.length > 0 && variants.every((v) => !v.available)),
      imageSource,
      gallery: m?.gallery?.length
        ? m.gallery
        : imageSource
          ? ((galleryData as Record<string, string[]>)[imageSource] ?? [])
          : [],
      image: imageSource ? ((images as Record<string, string>)[imageSource] ?? null) : null,
      specs: imageSource
        ? ((specsData as Record<string, string[]>)[imageSource] ?? []).map(noBrand)
        : [],
      options: m?.options ?? [],
      variants,
      content: m?.content ?? [],
		  docs: m?.docs ?? [],
    };
  }
);

export const productLines = Array.from(new Set(products.map((p) => p.line)));
export const productTypes = Array.from(new Set(products.map((p) => p.type)));

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);