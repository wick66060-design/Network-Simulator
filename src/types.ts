import { LucideIcon } from 'lucide-react';

export enum DeviceType {
  ROUTER = 'ROUTER',
  SWITCH = 'SWITCH',
  HUB = 'HUB',
  WIRELESS = 'WIRELESS',
  SECURITY = 'SECURITY',
  PC = 'PC',
  SERVER = 'SERVER',
  LAPTOP = 'LAPTOP',
  PRINTER = 'PRINTER',
  IP_PHONE = 'IP_PHONE',
  BOARD = 'BOARD',
  ACTUATOR = 'ACTUATOR',
  SENSOR = 'SENSOR',
  IOT_HOME = 'IOT_HOME',
  IOT_CITY = 'IOT_CITY',
  IOT_INDUSTRIAL = 'IOT_INDUSTRIAL',
  IOT_POWER = 'IOT_POWER',
  MISC = 'MISC',
  MULTIUSER = 'MULTIUSER',
  CLOUD = 'CLOUD',
}

export enum DeviceCategory {
  NETWORK = 'Network Devices',
  END_DEVICE = 'End Devices',
  COMPONENT = 'Components',
  CONNECTION = 'Connections',
  MISC = 'Miscellaneous',
  MULTIUSER = 'Multiuser Connection',
  HOME = 'Home',
  SMART_CITY = 'Smart City',
  INDUSTRIAL = 'Industrial',
  POWER_GRID = 'Power Grid',
}

export enum PortType {
  ETHERNET = 'Ethernet',
  FAST_ETHERNET = 'FastEthernet',
  GIGABIT_ETHERNET = 'GigabitEthernet',
  SERIAL = 'Serial',
  CONSOLE = 'Console',
}

export interface Port {
  id: string;
  name: string;
  type: PortType;
  isConnected: boolean;
}

export interface Device {
  id: string;
  type: DeviceType;
  model?: string;
  name: string;
  x: number;
  y: number;
  ipAddress?: string;
  subnetMask?: string;
  gateway?: string;
  dnsServer?: string;
  terminalHistory?: { command: string; output: string }[];
  terminalMode?: 'user' | 'enable' | 'config';
  bootTextShown?: boolean;
  ports: Port[];
  vlanDatabase?: { id: number; name: string }[];
  staticRoutes?: { network: string; mask: string; nextHop: string }[];
  ripEnabled?: boolean;
  modules?: { slot: number; type: string }[];
  services?: { type: string; enabled: boolean }[];
  customAttributes?: Record<string, string>;
}

export interface Connection {
  id: string;
  fromId: string;
  toId: string;
  fromPortId: string;
  toPortId: string;
  type: 'STRAIGHT_THROUGH' | 'CROSS_OVER' | 'CONSOLE' | 'FIBER' | 'SERIAL' | 'COAXIAL';
}

export interface TextBox {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
}

export interface Packet {
  id: string;
  fromId: string;
  toId: string;
  progress: number; // 0 to 1
  type: 'REQUEST' | 'REPLY';
}

export interface SimulationEvent {
  id: string;
  time: string;
  lastDevice: string;
  atDevice: string;
  type: string;
  info: string;
}

export interface NetworkState {
  devices: Device[];
  connections: Connection[];
  textBoxes: TextBox[];
  packets: Packet[];
  selectedDeviceIds: string[];
  selectedConnectionId: string | null;
  selectedTextBoxId: string | null;
  isSimulating: boolean;
  simMode: 'realtime' | 'simulation';
  viewMode: 'logical' | 'physical';
  eventList: SimulationEvent[];
}

export interface DeviceTemplate {
  type: DeviceType;
  category: DeviceCategory;
  model?: string;
  icon: LucideIcon;
  label: string;
  defaultName: string;
}
