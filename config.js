// Cấu hình AN PHÚC EDUCATION V5.5
// Ghi chú bảo mật: Không lưu API Key bí mật tại file JavaScript công khai.
// Khóa riêng (nếu dùng strict) và SĐT học sinh thật chỉ lưu tại Google Apps Script (Script Properties / Sheets).
window.ANPHUC_CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycbxnBt7C3AJ-VCCFV2BM6lP9a0mJQyHx2CgqK6YQWrC8mtwdakSiaLh9f8DqzmHkmPxl/exec',
  VERSION: 'V5.5',
  EXPECTED_API_BUILD: 'ANPHUC_V55_ATTENDANCE_ZALO_20261214',
  SMART_GEOMETRY_URL: './smart-hinh-hoc/',
  SMART_GEOMETRY_CLASSIC_URL: './smart-hinh-hoc/classic.html',
  ZALO_GATEWAY_DEFAULTS: {
    GATEWAY_URL: 'https://pummel-crumb-ferret.ngrok-free.dev',
    AUTH_MODE: 'simple',
    LOCAL_FORWARD_URL: 'http://localhost:5000',
    TEST_RECIPIENT_PHONE: '0972466347',
    CONFIG_SOURCE_NOTE: 'Zalo_Auto/khoi_dong.bat + zalo_gateway_config.json + Apps Script ScriptProperties'
  },
  CENTER_INFO: {
    name: 'TRUNG TÂM TOÁN AN PHÚC',
    slogan: 'Vững kiến thức. Chắc tương lai.',
    address: '30/11D Phước Tường, Phước Long, Nam Nha Trang',
    phone: '0972466347',
    zalo: '0972466347',
    maps_url: 'https://www.google.com/maps/search/?api=1&query=30%2F11D%20Ph%C6%B0%E1%BB%9Bc%20T%C6%B0%E1%BB%9Dng%2C%20Ph%C6%B0%E1%BB%9Bc%20Long%2C%20Nam%20Nha%20Trang'
  }
};
