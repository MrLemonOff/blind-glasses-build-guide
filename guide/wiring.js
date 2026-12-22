window.WIRING = {
  xiaoBread: {D0:"d1",D1:"d2",D2:"d3",D3:"d4",D4:"d5",D5:"d6",D6:"d7","5V":"h1",GND:"h2","3V3":"h3",D10:"h4",D9:"h5",D8:"h6",D7:"h7"},
  xiaoPerf:  {D0:"B1",D1:"B2",D2:"B3",D3:"B4",D4:"B5",D5:"B6",D6:"B7","5V":"H1",GND:"H2","3V3":"H3",D10:"H4",D9:"H5",D8:"H6",D7:"H7"},

  bread: {
    q1:{t:"q",E:"b12",B:"b13",C:"b14"}, q2:{t:"q",E:"b20",B:"b21",C:"b22"}, q3:{t:"q",E:"b28",B:"b29",C:"b30"},
    r1:{t:"r",v:"1k",a:"d9",b:"d13"}, r2:{t:"r",v:"1k",a:"e25",b:"e21"}, r3:{t:"r",v:"1k",a:"d33",b:"d29"},
    d1:{t:"d",a:"e14",k:"e18"}, d2:{t:"d",a:"d22",k:"d18"},
    r4:{t:"r",v:"220k",a:"f12",b:"f16"}, r5:{t:"r",v:"220k",a:"g16",b:"g20"}
  },
  breadWires: {
    w3v3:["j3","T+3","red"], wgnd:["j2","T-2","black"], wjoin:["T-10","B-10","black"],
    wM0:["T+8","B+8","orange"], wM:["h12","B+8","orange"],
    we1:["a12","B-12","black"], ws1:["a2","a9","blue"], wp:["a18","B+18","orange"],
    we2:["a20","B-20","black"], ws2:["a4","a25","green"],
    we3:["a28","B-28","black"], ws3:["a3","a33","white"],
    wr5:["j20","T-20","black"], wd0:["i16","a1","purple"]
  },
  modules: {
    motorL:{name:"Left motor",pins:[["red","b18","A12","red"],["black","c14","B12","black"]]},
    motorR:{name:"Right motor",pins:[["red","c18","A18","red"],["black","c22","B18","black"]]},
    tof:{name:"VL53L8CX",pins:[["VIN","T+14","I9","red"],["GND","T-14","J9","black"],["SDA","a5","H9","blue"],["SCL","a6","G9","white"]]},
    imu:{name:"LSM6DSOX",pins:[["VIN","T+18","I11","red"],["GND","T-18","J11","black"],["SDA","b5","H11","blue"],["SCL","b6","G11","white"]]},
    us:{name:"US-100",pins:[["VCC","T+22","I13","red"],["GND","T-22","J13","black"],["Trig","a7","H13","green"],["Echo","j7","G13","purple"]]},
    light:{name:"Light",pins:[["red","B+27","A24","red"],["black","c30","B24","black"]]},
    buttons:{name:"Buttons",pins:[["Talk","j6","I15","green"],["SOS","j5","H15","orange"],["GND","T-26","J15","black"]]},
    battery:{name:"Battery",pins:[["red (after the switch)","j12","A22","red"],["black","T-12","B22","black"]]},
    batwire:{name:"XIAO BAT+",pins:[["BAT+","i12","A8","red"]]}
  },
  perf: {
    q1:{t:"q",E:"D10",B:"D11",C:"D12"}, q2:{t:"q",E:"D16",B:"D17",C:"D18"}, q3:{t:"q",E:"D22",B:"D23",C:"D24"},
    r1:{t:"r",v:"1k",a:"F15",b:"F11"}, r2:{t:"r",v:"1k",a:"F21",b:"F17"}, r3:{t:"r",v:"1k",a:"E19",b:"E23"},
    d1:{t:"d",a:"D14",k:"A14"}, d2:{t:"d",a:"D20",k:"A20"},
    r4:{t:"r",v:"220k",a:"A9",b:"E9"}, r5:{t:"r",v:"220k",a:"F8",b:"J8"}
  },
  perfBus: { gnd:["J2","J24","black"], v33:["I3","I13","red"], bat:["A8","A24","orange"] },
  perfLinks: {
    lg:["H2","J2","black"], lv:["H3","I3","red"],
    c1a:["D12","B12","blue"], c1b:["D12","D14","blue"], b1:["D11","F11","blue"], e1:["D10","J10","black"],
    c2a:["D18","B18","green"], c2b:["D18","D20","green"], b2:["D17","F17","green"], e2:["D16","J16","black"],
    c3a:["D24","B24","white"], b3:["D23","E23","white"], e3:["D22","J22","black"], lb:["B22","D22","black"],
    n1:["E9","E8","purple"], n2:["E8","F8","purple"], sD0:["E8","B1","purple"],
    sD1:["B2","F15","blue"], sD2:["B3","E19","white"], sD3:["B4","F21","green"],
    sda1:["B5","H9","blue"], sda2:["H9","H11","blue"], scl1:["B6","G9","white"], scl2:["G9","G11","white"],
    trig:["B7","H13","green"], echo:["H7","G13","purple"], talk:["H6","I15","green"], sos:["H5","H15","orange"]
  }
};
