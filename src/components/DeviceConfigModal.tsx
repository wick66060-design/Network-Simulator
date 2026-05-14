import React, { useState, useEffect } from 'react';
import { 
  X, 
  Settings2, 
  Terminal, 
  Monitor, 
  Cpu, 
  Layers, 
  Network, 
  Globe, 
  Mail, 
  Shield, 
  Activity, 
  Settings, 
  HardDrive,
  ArrowLeft,
  Plus,
  Trash2,
  Info,
  Zap,
  Box,
  FileText,
  Code,
  LayoutGrid,
  Lock,
  Wifi,
  Bluetooth,
  Phone,
  Search,
  Database,
  Play,
  Server,
  Smartphone,
  Cloud,
  User,
  Radio
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Device, DeviceType, Port, PortType } from '../types';
import { cn } from '../utils';

interface DeviceConfigModalProps {
  device: Device;
  onClose: () => void;
  onUpdate: (updates: Partial<Device>) => void;
  onCommand: (cmd: string) => void;
}

export const DeviceConfigModal: React.FC<DeviceConfigModalProps> = ({ 
  device, 
  onClose, 
  onUpdate, 
  onCommand 
}) => {
  const [activeTab, setActiveTab] = useState<'physical' | 'config' | 'cli' | 'desktop' | 'services' | 'programming' | 'attributes'>('physical');
  const [activeConfigMenu, setActiveConfigMenu] = useState<string>('global-settings');
  const [openApp, setOpenApp] = useState<string | null>(null);

  const isNetworkDevice = [DeviceType.ROUTER, DeviceType.SWITCH, DeviceType.HUB, DeviceType.WIRELESS, DeviceType.SECURITY].includes(device.type);
  const isEndDevice = [DeviceType.PC, DeviceType.LAPTOP, DeviceType.SERVER, DeviceType.PRINTER, DeviceType.IP_PHONE].includes(device.type);

  useEffect(() => {
    if (isNetworkDevice) {
      setActiveTab('physical');
    } else if (isEndDevice) {
      setActiveTab('desktop');
    }
  }, [device.type]);

  const tabs = [
    { id: 'physical', label: 'Physical', icon: Cpu },
    { id: 'config', label: 'Config', icon: Settings2 },
    ...(isNetworkDevice ? [{ id: 'cli', label: 'CLI', icon: Terminal }] : []),
    ...(isEndDevice ? [
      { id: 'services', label: 'Services', icon: HardDrive },
      { id: 'desktop', label: 'Desktop', icon: LayoutGrid },
      { id: 'programming', label: 'Programming', icon: Code },
    ] : []),
    { id: 'attributes', label: 'Attributes', icon: Info },
  ];

  const desktopApps = [
    { category: 'Connectivity', apps: [
      { id: 'ip_config', name: 'IP Configuration', icon: Settings2, color: 'bg-blue-500' },
      { id: 'dial_up', name: 'Dial-up', icon: Phone, color: 'bg-slate-600' },
      { id: 'vpn', name: 'VPN', icon: Lock, color: 'bg-indigo-600' },
      { id: 'pppoe', name: 'PPPoE Dialer', icon: Zap, color: 'bg-yellow-600' },
      { id: 'telnet_ssh', name: 'Telnet/SSH Client', icon: Terminal, color: 'bg-slate-800' },
      { id: 'bluetooth', name: 'Bluetooth', icon: Bluetooth, color: 'bg-blue-600' },
    ]},
    { category: 'Tools', apps: [
      { id: 'terminal', name: 'Terminal', icon: Terminal, color: 'bg-slate-900' },
      { id: 'cmd', name: 'Command Prompt', icon: Terminal, color: 'bg-black' },
      { id: 'browser', name: 'Web Browser', icon: Globe, color: 'bg-orange-500' },
      { id: 'text_editor', name: 'Text Editor', icon: FileText, color: 'bg-blue-400' },
      { id: 'mib_browser', name: 'MIB Browser', icon: Search, color: 'bg-emerald-600' },
    ]},
    { category: 'Analysis/IoT', apps: [
      { id: 'traffic_gen', name: 'Traffic Generator', icon: Activity, color: 'bg-red-500' },
      { id: 'netflow', name: 'NetFlow Collector', icon: Database, color: 'bg-purple-600' },
      { id: 'iot_monitor', name: 'IoT Monitor', icon: Monitor, color: 'bg-emerald-500' },
      { id: 'iot_ide', name: 'IoT IDE', icon: Code, color: 'bg-slate-700' },
      { id: 'iox_ide', name: 'IoX IDE', icon: Code, color: 'bg-indigo-700' },
    ]},
    { category: 'System', apps: [
      { id: 'firewall', name: 'Firewall (IPv6)', icon: Shield, color: 'bg-red-600' },
      { id: 'ip_comm', name: 'IP Communicator', icon: Phone, color: 'bg-emerald-600' },
      { id: 'email', name: 'Email', icon: Mail, color: 'bg-blue-500' },
      { id: 'tftp', name: 'TFTP Service', icon: HardDrive, color: 'bg-slate-600' },
      { id: 'user_apps', name: 'User Apps Manager', icon: LayoutGrid, color: 'bg-slate-500' },
    ]},
  ];

  const renderPhysical = () => {
    const handleDragStart = (e: React.DragEvent, moduleId: string) => {
      e.dataTransfer.setData('moduleId', moduleId);
    };

    const handleDrop = (slot: number) => {
      const moduleId = window.event && (window.event as any).dataTransfer.getData('moduleId');
      if (!moduleId) return;

      const newModules = [...(device.modules || [])];
      const existingIdx = newModules.findIndex(m => m.slot === slot);
      
      if (existingIdx !== -1) {
        newModules[existingIdx] = { slot, type: moduleId };
      } else {
        newModules.push({ slot, type: moduleId });
      }

      // Add ports based on module
      const newPorts = [...device.ports];
      const modulePorts: Port[] = [];
      
      if (moduleId === 'HWIC-2T') {
        modulePorts.push(
          { id: `S${slot}/0`, name: `Serial${slot}/0`, type: PortType.SERIAL, isConnected: false },
          { id: `S${slot}/1`, name: `Serial${slot}/1`, type: PortType.SERIAL, isConnected: false }
        );
      } else if (moduleId === 'HWIC-4ESW') {
        for (let i = 0; i < 4; i++) {
          modulePorts.push({ id: `Fa${slot}/${i}`, name: `FastEthernet${slot}/${i}`, type: PortType.FAST_ETHERNET, isConnected: false });
        }
      } else if (moduleId === 'GLC-LH-SMD') {
        modulePorts.push({ id: `Gi${slot}/1`, name: `GigabitEthernet${slot}/1`, type: PortType.GIGABIT_ETHERNET, isConnected: false });
      } else if (moduleId === 'NM-1E') {
        modulePorts.push({ id: `Et${slot}/1`, name: `Ethernet${slot}/1`, type: PortType.ETHERNET, isConnected: false });
      }

      // Filter out old ports for this slot if any
      const filteredPorts = newPorts.filter(p => !p.id.includes(`${slot}/`));
      
      onUpdate({ 
        modules: newModules,
        ports: [...filteredPorts, ...modulePorts]
      });
    };

    const renderChassis = () => {
      switch (device.type) {
        case DeviceType.ROUTER:
        case DeviceType.SWITCH:
          return (
            <div className="w-full max-w-2xl aspect-[6/1] bg-[#1a1a1a] rounded-xl border-4 border-[#333] shadow-2xl relative overflow-hidden flex items-center justify-between px-8">
              <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '10px 10px' }} />
              
              {/* Rack Ears */}
              <div className="absolute left-0 top-0 bottom-0 w-4 bg-[#222] border-r border-white/10 flex flex-col justify-around py-2">
                <div className="w-2 h-2 rounded-full bg-[#444] mx-auto" />
                <div className="w-2 h-2 rounded-full bg-[#444] mx-auto" />
              </div>
              <div className="absolute right-0 top-0 bottom-0 w-4 bg-[#222] border-l border-white/10 flex flex-col justify-around py-2">
                <div className="w-2 h-2 rounded-full bg-[#444] mx-auto" />
                <div className="w-2 h-2 rounded-full bg-[#444] mx-auto" />
              </div>

              <div className="flex gap-4 items-center">
                {/* Fixed Ports */}
                <div className="flex flex-col gap-2">
                  <div className="flex gap-1">
                    {[1, 2].map(i => (
                      <div key={i} className="w-6 h-6 bg-black border border-white/20 rounded-sm flex items-center justify-center">
                        <div className="w-3 h-3 bg-blue-500/20 border border-blue-500/40 rounded-sm" />
                      </div>
                    ))}
                  </div>
                  <div className="text-[6px] text-white/20 text-center uppercase font-bold">Console / Aux</div>
                </div>

                {/* Status LEDs */}
                <div className="flex flex-col gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]" />
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/20" />
                  <div className="w-1.5 h-1.5 rounded-full bg-yellow-500/20" />
                </div>
              </div>

              {/* Slots */}
              <div className="flex-1 flex justify-center gap-4 px-8">
                {[0, 1, 2].map(slot => {
                  const module = device.modules?.find(m => m.slot === slot);
                  return (
                    <div 
                      key={slot} 
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDrop(slot)}
                      className={cn(
                        "w-32 h-12 rounded border transition-all flex flex-col items-center justify-center gap-1 relative overflow-hidden",
                        module ? "bg-[#222] border-emerald-500/30" : "bg-black/60 border-white/10 hover:border-emerald-500/50 cursor-pointer"
                      )}
                    >
                      {module ? (
                        <>
                          <div className="text-[8px] text-emerald-400 font-bold">{module.type}</div>
                          <div className="flex gap-1">
                            {[...Array(module.type === 'HWIC-4ESW' ? 4 : 2)].map((_, i) => (
                              <div key={i} className="w-3 h-3 bg-black border border-white/20 rounded-sm" />
                            ))}
                          </div>
                          <button 
                            onClick={() => {
                              const newModules = device.modules?.filter(m => m.slot !== slot);
                              const newPorts = device.ports.filter(p => !p.id.includes(`${slot}/`));
                              onUpdate({ modules: newModules, ports: newPorts });
                            }}
                            className="absolute top-0 right-0 p-0.5 bg-red-500/20 hover:bg-red-500/40 text-red-400 rounded-bl transition-colors"
                          >
                            <X size={8} />
                          </button>
                        </>
                      ) : (
                        <>
                          <div className="text-[8px] text-white/20 uppercase font-bold">Slot {slot}</div>
                          <Plus size={12} className="text-white/10 group-hover:text-emerald-500 transition-colors" />
                        </>
                      )}
                      <div className="absolute -right-1 top-0 bottom-0 w-0.5 bg-white/5" />
                    </div>
                  );
                })}
              </div>

              {/* Logo/Model */}
              <div className="text-right">
                <div className="text-[10px] font-bold text-white/40 italic">CISCO</div>
                <div className="text-[8px] text-white/20 font-mono">{device.model}</div>
              </div>
            </div>
          );
        case DeviceType.PC:
        case DeviceType.SERVER:
          return (
            <div className="w-64 aspect-[2/3] bg-[#1a1a1a] rounded-2xl border-4 border-[#333] shadow-2xl relative overflow-hidden p-6 flex flex-col gap-6">
              {/* PC Back Panel */}
              <div className="w-full h-16 bg-black/40 rounded border border-white/5 flex flex-wrap gap-2 p-2">
                {[...Array(6)].map((_, i) => <div key={i} className="w-4 h-4 bg-black border border-white/20 rounded-sm" />)}
              </div>
              <div className="w-full h-12 bg-black/40 rounded border border-white/5 flex items-center justify-center">
                <div className="w-16 h-4 bg-black border border-white/20 rounded-sm" />
              </div>
              <div className="flex-1 border-2 border-dashed border-white/5 rounded-xl flex items-center justify-center">
                <div className="text-[8px] text-white/10 uppercase font-bold">Expansion Slots</div>
              </div>
              <div className="h-12 flex items-center justify-between">
                <div className="w-8 h-8 rounded-full bg-black border border-white/20 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                </div>
                <div className="flex flex-col gap-1">
                  <div className="w-12 h-1 bg-white/10 rounded" />
                  <div className="w-8 h-1 bg-white/10 rounded" />
                </div>
              </div>
            </div>
          );
        case DeviceType.LAPTOP:
          return (
            <div className="w-full max-w-xl aspect-[16/10] bg-[#1a1a1a] rounded-2xl border-4 border-[#333] shadow-2xl relative overflow-hidden flex flex-col">
              <div className="flex-1 bg-black/40 p-8 flex flex-col gap-4">
                <div className="w-full h-32 bg-black/60 rounded-xl border border-white/5 flex items-center justify-center">
                  <Monitor size={48} className="text-white/5" />
                </div>
                <div className="flex-1 grid grid-cols-10 gap-1 p-4 bg-black/20 rounded-lg">
                  {[...Array(40)].map((_, i) => <div key={i} className="aspect-square bg-white/5 rounded-sm" />)}
                </div>
              </div>
              <div className="h-4 bg-[#222] border-t border-white/10" />
            </div>
          );
        default:
          return (
            <div className="w-48 h-48 bg-[#1a1a1a] rounded-3xl border-4 border-[#333] shadow-2xl flex items-center justify-center">
              <Box size={64} className="text-white/5" />
            </div>
          );
      }
    };

    return (
      <div className="flex h-full gap-6">
        <div className="w-64 border-r border-white/10 pr-6 overflow-y-auto custom-scrollbar">
          <h3 className="text-[10px] uppercase tracking-widest text-white/40 font-bold mb-4">Modules</h3>
          <div className="space-y-2">
            {[
              { id: 'HWIC-2T', name: 'HWIC-2T', desc: '2-Port Serial Module' },
              { id: 'HWIC-4ESW', name: 'HWIC-4ESW', desc: '4-Port Ethernet Switch' },
              { id: 'GLC-LH-SMD', name: 'GLC-LH-SMD', desc: '1000Base-LX/LH SFP' },
              { id: 'NM-1E', name: 'NM-1E', desc: '1-Port Ethernet NM' },
            ].map(mod => (
              <div 
                key={mod.id} 
                draggable
                onDragStart={(e) => handleDragStart(e, mod.id)}
                className="p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all cursor-grab active:cursor-grabbing group"
              >
                <div className="text-xs font-bold text-emerald-400 mb-1">{mod.id}</div>
                <div className="text-[10px] text-white/40 leading-tight">{mod.desc}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center bg-black/40 rounded-3xl border border-white/5 p-8">
          {renderChassis()}
          <div className="mt-8 text-center">
            <div className="text-sm font-bold text-white/60 mb-2">{device.name} Chassis View</div>
            <div className="text-xs text-white/20">Drag modules from the sidebar into empty slots to expand device capabilities.</div>
          </div>
        </div>
      </div>
    );
  };

  const renderConfig = () => {
    const menuItems = [
      { id: 'global', label: 'Global', items: [
        { id: 'global-settings', label: 'Settings' },
        { id: 'global-algorithm', label: 'Algorithm Settings' },
      ]},
      { id: 'routing', label: 'Routing', items: [
        { id: 'routing-static', label: 'Static' },
        { id: 'routing-rip', label: 'RIP' },
      ]},
      ...(device.type === DeviceType.SWITCH ? [{ id: 'switching', label: 'Switching', items: [
        { id: 'switching-vlan', label: 'VLAN Database' },
      ]}] : []),
      { id: 'interface', label: 'Interface', items: device.ports.map(p => ({ id: `interface-${p.id}`, label: p.name })) },
    ];

    return (
      <div className="flex h-full gap-6">
        <div className="w-64 border-r border-white/10 pr-6 overflow-y-auto custom-scrollbar">
          {menuItems.map(section => (
            <div key={section.id} className="mb-6">
              <h3 className="text-[10px] uppercase tracking-widest text-white/40 font-bold mb-3 px-2">{section.label}</h3>
              <div className="space-y-1">
                {section.items.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveConfigMenu(item.id)}
                    className={cn(
                      "w-full text-left px-3 py-2 rounded-lg text-xs transition-all",
                      activeConfigMenu === item.id ? "bg-emerald-500/20 text-emerald-400 font-bold" : "text-white/60 hover:bg-white/5"
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
          <div className="max-w-xl space-y-8">
            {activeConfigMenu === 'global-settings' && (
              <div className="space-y-6">
                <h4 className="text-sm font-bold text-white/80">Global Settings</h4>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">Display Name</label>
                    <input 
                      type="text" 
                      value={device.name}
                      onChange={(e) => onUpdate({ name: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">Hostname</label>
                    <input 
                      type="text" 
                      placeholder="Router"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                    />
                  </div>
                </div>
              </div>
            )}
            {activeConfigMenu === 'routing-static' && (
              <div className="space-y-6">
                <h4 className="text-sm font-bold text-white/80">Static Routing</h4>
                <div className="p-6 rounded-2xl bg-black/20 border border-white/5 space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] text-white/30">Network</label>
                      <input type="text" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono" placeholder="0.0.0.0" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] text-white/30">Mask</label>
                      <input type="text" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono" placeholder="0.0.0.0" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] text-white/30">Next Hop</label>
                      <input type="text" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono" placeholder="0.0.0.0" />
                    </div>
                  </div>
                  <button className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-xs font-bold transition-colors">Add Route</button>
                </div>
              </div>
            )}
            {activeConfigMenu.startsWith('interface-') && (
              <div className="space-y-6">
                <h4 className="text-sm font-bold text-white/80">Interface {device.ports.find(p => `interface-${p.id}` === activeConfigMenu)?.name}</h4>
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                    <div className="space-y-1">
                      <div className="text-xs font-bold">Port Status</div>
                      <div className="text-[10px] text-white/40">Enable or disable this interface</div>
                    </div>
                    <div className="w-12 h-6 bg-emerald-500 rounded-full relative cursor-pointer">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">IPv4 Address</label>
                      <input type="text" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono" placeholder="0.0.0.0" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">Subnet Mask</label>
                      <input type="text" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono" placeholder="255.255.255.0" />
                    </div>
                  </div>
                </div>
              </div>
            )}
            {/* Fallback for other menus */}
            {!['global-settings', 'routing-static'].includes(activeConfigMenu) && !activeConfigMenu.startsWith('interface-') && (
              <div className="flex flex-col items-center justify-center h-64 text-white/20 italic">
                <Settings size={48} className="mb-4 opacity-10" />
                <div>Configuration for "{activeConfigMenu}" is active.</div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderCLI = () => {
    const prompt = device.terminalMode === 'config' 
      ? `${device.name}(config)# ` 
      : device.terminalMode === 'enable' 
        ? `${device.name}# ` 
        : `${device.name}> `;

    const bootText = `System Bootstrap, Version 15.1(4)M4, RELEASE SOFTWARE (fc1)
Technical Support: http://www.cisco.com/techsupport
Copyright (c) 2010 by cisco Systems, Inc.
Total memory size = 512 MB - On-board = 512 MB, DIMM0 = 0 MB
CISCO2901/K9 platform with 524288 Kbytes of main memory
Main memory is configured to 72/-1(On-board/DIMM0) bit mode with ECC disabled

Readonly ROMMON initialized

program load complete, entry point: 0x80803000, size: 0x1b340
program load complete, entry point: 0x80803000, size: 0x1b340

IOS Image Load Test
___________________
Digitally Signed Release Software
program load complete, entry point: 0x81000000, size: 0x3bcd3d8
Self decompressing the image :
########################################################################## [OK]
Smart Init is enabled
smart init is sizing iomem
                  TYPE      MEMORY_REQ
     Onboard devices &
          buffer pools      0x0228F000
-----------------------------------------------
                TOTAL:      0x0228F000
Rounded IOMEM up to: 36Mb.
Using 6 percent iomem. [36Mb/512Mb]

              Restricted Rights Legend

Use, duplication, or disclosure by the Government is
subject to restrictions as set forth in subparagraph
(c) of the Commercial Computer Software - Restricted
Rights clause at FAR sec. 52.227-19 and subparagraph
(c) (1) (ii) of the Rights in Technical Data and Computer
Software clause at DFARS sec. 252.227-7013.

           cisco Systems, Inc.
           170 West Tasman Drive
           San Jose, California 95134-1706

Cisco IOS Software, C2900 Software (C2900-UNIVERSALK9-M), Version 15.1(4)M5, RELEASE SOFTWARE (fc2)Technical Support: http://www.cisco.com/techsupport
Copyright (c) 1986-2007 by Cisco Systems, Inc.
Compiled Wed 18-Jul-07 04:52 by pt_team
Image text-base: 0x2100F918, data-base: 0x24729040

This product contains cryptographic features and is subject to United
States and local country laws governing import, export, transfer and
use. Delivery of Cisco cryptographic products does not imply
third-party authority to import, export, distribute or use encryption.
Importers, exporters, distributors and users are responsible for
compliance with U.S. and local country laws. By using this product you
agree to comply with applicable laws and regulations. If you are unable
to comply with U.S. and local laws, return this product immediately.

A summary of U.S. laws governing Cisco cryptographic products may be found at:
http://www.cisco.com/wwl/export/crypto/tool/stqrg.html

If you require further assistance please contact us by sending email to
export@cisco.com.

Cisco CISCO2901/K9 (revision 1.0) with 491520K/32768K bytes of memory.
Processor board ID FTX152400KS
2 Gigabit Ethernet interfaces
DRAM configuration is 64 bits wide with parity disabled.
255K bytes of non-volatile configuration memory.
249856K bytes of ATA System CompactFlash 0 (Read/Write)


         --- System Configuration Dialog ---

Would you like to enter the initial configuration dialog? [yes/no]: n


Press RETURN to get started!`;

    return (
      <div className="h-full flex flex-col bg-black/40 rounded-3xl border border-white/5 overflow-hidden">
        <div className="px-4 py-2 border-b border-white/10 bg-white/5 flex items-center justify-between">
          <div className="text-[10px] font-mono text-white/40 uppercase tracking-widest">IOS Command Line Interface</div>
          <div className="flex gap-1">
            <div className="w-2 h-2 rounded-full bg-red-500/50" />
            <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
            <div className="w-2 h-2 rounded-full bg-emerald-500/50" />
          </div>
        </div>
        <div className="flex-1 p-4 font-mono text-xs overflow-y-auto custom-scrollbar space-y-1">
          {!device.bootTextShown && (
            <div className="text-emerald-500/60 mb-4 whitespace-pre-wrap">
              {bootText}
            </div>
          )}
          {device.terminalHistory?.map((entry, idx) => {
            // Calculate prompt for history entries if we wanted to be super accurate
            // but for now we just show what was typed.
            // Actually, we should probably store the prompt in history too if we want it perfect.
            // For now, let's just show the command and output.
            return (
              <div key={idx} className="space-y-1">
                {entry.command !== '' && (
                  <div className="flex gap-2 text-white/80">
                    <span className="text-emerald-500/50 font-bold opacity-50">#</span>
                    <span>{entry.command}</span>
                  </div>
                )}
                {entry.output !== '' && (
                  <div className="text-white/40 whitespace-pre-wrap pl-4 border-l border-white/5 mb-2">{entry.output}</div>
                )}
              </div>
            );
          })}
          <div className="flex gap-2 items-center">
            <span className="text-emerald-500 font-bold whitespace-nowrap">{prompt}</span>
            <input 
              autoFocus
              type="text" 
              className="flex-1 bg-transparent border-none outline-none text-white"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  onCommand(e.currentTarget.value);
                  e.currentTarget.value = '';
                }
              }}
            />
          </div>
        </div>
      </div>
    );
  };

  const renderDesktop = () => {
    if (openApp) {
      return (
        <div className="h-full flex flex-col animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setOpenApp(null)}
                className="p-2 hover:bg-white/10 rounded-xl transition-colors text-white/40 hover:text-white"
              >
                <ArrowLeft size={20} />
              </button>
              <h3 className="text-lg font-bold">{openApp.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</h3>
            </div>
            <button onClick={() => setOpenApp(null)} className="p-2 hover:bg-red-500/20 hover:text-red-400 rounded-xl transition-colors">
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 bg-black/20 rounded-3xl border border-white/5 p-8 overflow-y-auto custom-scrollbar">
            {openApp === 'ip_config' ? (
              <div className="max-w-2xl mx-auto space-y-8">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <h4 className="text-sm font-bold text-white/80 flex items-center gap-2">
                      <Network size={16} className="text-blue-400" />
                      IP Configuration
                    </h4>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">IP Address</label>
                        <input 
                          type="text" 
                          value={device.ipAddress || ''}
                          onChange={(e) => onUpdate({ ipAddress: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-blue-500/50 transition-colors"
                          placeholder="0.0.0.0"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">Subnet Mask</label>
                        <input 
                          type="text" 
                          value={device.subnetMask || ''}
                          onChange={(e) => onUpdate({ subnetMask: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-blue-500/50 transition-colors"
                          placeholder="255.255.255.0"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">Default Gateway</label>
                        <input 
                          type="text" 
                          value={device.gateway || ''}
                          onChange={(e) => onUpdate({ gateway: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-blue-500/50 transition-colors"
                          placeholder="0.0.0.0"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <h4 className="text-sm font-bold text-white/80 flex items-center gap-2">
                      <Globe size={16} className="text-emerald-400" />
                      DNS Server
                    </h4>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">DNS Server</label>
                        <input 
                          type="text" 
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-emerald-500/50 transition-colors"
                          placeholder="0.0.0.0"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-white/20 italic">
                <LayoutGrid size={64} className="mb-6 opacity-10" />
                <div className="text-lg font-bold mb-2">Application Active</div>
                <div className="text-sm">The "{openApp}" module is running.</div>
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="h-full overflow-y-auto custom-scrollbar pr-2">
        <div className="space-y-12 pb-8">
          {desktopApps.map(category => (
            <div key={category.category} className="space-y-6">
              <h3 className="text-[10px] uppercase tracking-widest text-white/40 font-bold px-2">{category.category}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {category.apps.map(app => (
                  <button
                    key={app.id}
                    onClick={() => setOpenApp(app.id)}
                    className="flex flex-col items-center gap-3 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all group"
                  >
                    <div className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 group-active:scale-95",
                      app.color
                    )}>
                      <app.icon size={24} className="text-white" />
                    </div>
                    <span className="text-[10px] font-bold text-center leading-tight text-white/60 group-hover:text-white transition-colors">{app.name}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderAttributes = () => (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-white/80">Device Metadata</h3>
        <button className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold transition-all">
          <Plus size={14} />
          Add Attribute
        </button>
      </div>
      <div className="flex-1 bg-black/20 rounded-3xl border border-white/5 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-white/5">
              <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-white/40 font-bold">Attribute Name</th>
              <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-white/40 font-bold">Value</th>
              <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-white/40 font-bold w-20"></th>
            </tr>
          </thead>
          <tbody className="text-xs">
            {[
              { name: 'Device ID', value: device.id },
              { name: 'Model', value: device.model || 'Generic' },
              { name: 'Type', value: device.type },
              { name: 'OS Version', value: 'NetSim OS 2.5.0' },
              { name: 'MAC Address', value: '00:1A:2B:3C:4D:5E' },
              { name: 'Uptime', value: '02:45:12' },
            ].map((attr, idx) => (
              <tr key={idx} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="px-6 py-4 font-mono text-white/60">{attr.name}</td>
                <td className="px-6 py-4 font-mono text-emerald-400">{attr.value}</td>
                <td className="px-6 py-4">
                  <button className="p-2 text-white/20 hover:text-red-400 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-12">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-md"
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-6xl h-full max-h-[800px] bg-[#1a1a1a] rounded-[40px] border border-white/10 shadow-2xl overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="px-8 py-6 border-b border-white/10 flex items-center justify-between bg-white/5">
            <div className="flex items-center gap-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                <Settings2 className="text-emerald-500" size={24} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{device.name}</h2>
                <div className="text-xs text-white/40 font-mono">{device.model} • {device.type}</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Online</span>
              </div>
              <button 
                onClick={onClose}
                className="p-3 hover:bg-white/10 rounded-2xl transition-all text-white/40 hover:text-white"
              >
                <X size={24} />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="px-8 border-b border-white/5 flex gap-8 bg-white/2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id as any); setOpenApp(null); }}
                className={cn(
                  "flex items-center gap-2 px-4 py-4 text-xs font-bold uppercase tracking-widest transition-all border-b-2 relative",
                  activeTab === tab.id ? "text-emerald-400 border-emerald-500" : "text-white/40 border-transparent hover:text-white"
                )}
              >
                <tab.icon size={16} />
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div layoutId="activeTab" className="absolute inset-0 bg-emerald-500/5 -z-10" />
                )}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 p-8 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="h-full"
              >
                {activeTab === 'physical' && renderPhysical()}
                {activeTab === 'config' && renderConfig()}
                {activeTab === 'cli' && renderCLI()}
                {activeTab === 'desktop' && renderDesktop()}
                {activeTab === 'attributes' && renderAttributes()}
                {activeTab === 'programming' && (
                  <div className="h-full flex flex-col bg-black/40 rounded-3xl border border-white/5 overflow-hidden">
                    <div className="px-6 py-3 border-b border-white/10 bg-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex gap-1.5">
                          <div className="w-3 h-3 rounded-full bg-red-500/50" />
                          <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                          <div className="w-3 h-3 rounded-full bg-emerald-500/50" />
                        </div>
                        <div className="h-4 w-px bg-white/10" />
                        <div className="text-[10px] font-mono text-white/40 uppercase tracking-widest">main.py</div>
                      </div>
                      <div className="flex gap-2">
                        <button className="px-4 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-[10px] font-bold uppercase transition-all flex items-center gap-2">
                          <Plus size={12} />
                          New File
                        </button>
                        <button className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-[10px] font-bold uppercase transition-all flex items-center gap-2">
                          <Play size={12} />
                          Run Script
                        </button>
                      </div>
                    </div>
                    <div className="flex-1 p-0 font-mono text-xs overflow-hidden flex">
                      <div className="w-12 bg-white/2 border-r border-white/5 flex flex-col items-center py-4 text-white/20 select-none">
                        {[...Array(20)].map((_, i) => <div key={i} className="h-5 leading-5">{i + 1}</div>)}
                      </div>
                      <textarea 
                        className="flex-1 bg-transparent p-4 outline-none text-white resize-none custom-scrollbar"
                        spellCheck={false}
                        defaultValue={`import time
from gpio import *

def main():
    print("Starting IoT Controller...")
    pinMode(0, OUT)
    
    while True:
        digitalWrite(0, HIGH)
        print("LED ON")
        time.sleep(1)
        digitalWrite(0, LOW)
        print("LED OFF")
        time.sleep(1)

if __name__ == "__main__":
    main()`}
                      />
                    </div>
                  </div>
                )}
                {activeTab === 'services' && (
                  <div className="h-full flex gap-6">
                    <div className="w-64 border-r border-white/10 pr-6 overflow-y-auto custom-scrollbar">
                      <h3 className="text-[10px] uppercase tracking-widest text-white/40 font-bold mb-4">Available Services</h3>
                      <div className="space-y-1">
                        {['HTTP', 'DHCP', 'TFTP', 'DNS', 'SYSLOG', 'NTP', 'EMAIL', 'FTP', 'IOT'].map(service => (
                          <button
                            key={service}
                            className="w-full text-left px-3 py-2 rounded-lg text-xs text-white/60 hover:bg-white/5 transition-all"
                          >
                            {service}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex-1 space-y-8 overflow-y-auto custom-scrollbar pr-2">
                      {['HTTP', 'DHCP', 'DNS'].map(serviceType => {
                        const isEnabled = device.services?.find(s => s.type === serviceType)?.enabled ?? false;
                        return (
                          <div key={serviceType} className="p-6 rounded-3xl bg-white/5 border border-white/10 space-y-6">
                            <div className="flex items-center justify-between">
                              <div className="space-y-1">
                                <h4 className="text-sm font-bold text-white">{serviceType} Service</h4>
                                <p className="text-[10px] text-white/40">Configure {serviceType.toLowerCase()} server settings</p>
                              </div>
                              <div 
                                onClick={() => {
                                  const newServices = [...(device.services || [])];
                                  const idx = newServices.findIndex(s => s.type === serviceType);
                                  if (idx !== -1) {
                                    newServices[idx] = { ...newServices[idx], enabled: !isEnabled };
                                  } else {
                                    newServices.push({ type: serviceType, enabled: true });
                                  }
                                  onUpdate({ services: newServices });
                                }}
                                className={cn(
                                  "w-12 h-6 rounded-full relative cursor-pointer transition-colors",
                                  isEnabled ? "bg-emerald-500" : "bg-white/10"
                                )}
                              >
                                <div className={cn(
                                  "absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all",
                                  isEnabled ? "right-1" : "left-1"
                                )} />
                              </div>
                            </div>
                            {isEnabled && (
                              <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                                <div className="space-y-2">
                                  <label className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">Server Name</label>
                                  <input type="text" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm" placeholder={`${device.name}-${serviceType}`} />
                                </div>
                                {serviceType === 'HTTP' && (
                                  <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">Index.html Content</label>
                                    <textarea className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono h-32 resize-none" defaultValue="<html><body><h1>Welcome to NetSim</h1></body></html>" />
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
