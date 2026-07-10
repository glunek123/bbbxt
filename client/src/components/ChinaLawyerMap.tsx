import { Box, Typography } from '@mui/material';

type CityResource = {
  name: string;
  count: number;
  x: number;
  y: number;
  tier: 'core' | 'focus';
};

const cityResources: CityResource[] = [
  { name: '上海', count: 412, x: 76.0, y: 59.8, tier: 'core' },
  { name: '北京', count: 326, x: 66.5, y: 41.3, tier: 'core' },
  { name: '深圳', count: 305, x: 64.9, y: 82.5, tier: 'core' },
  { name: '广州', count: 288, x: 63.0, y: 81.4, tier: 'core' },
  { name: '杭州', count: 276, x: 74.1, y: 62.0, tier: 'core' },
  { name: '成都', count: 268, x: 48.7, y: 63.5, tier: 'core' },
  { name: '武汉', count: 252, x: 63.9, y: 63.5, tier: 'core' },
  { name: '南京', count: 241, x: 72.3, y: 57.5, tier: 'focus' },
  { name: '重庆', count: 233, x: 52.4, y: 67.3, tier: 'focus' },
  { name: '西安', count: 218, x: 57.9, y: 52.2, tier: 'focus' },
  { name: '苏州', count: 204, x: 74.9, y: 59.0, tier: 'focus' },
  { name: '天津', count: 197, x: 68.6, y: 43.6, tier: 'focus' },
  { name: '郑州', count: 186, x: 65.1, y: 53.0, tier: 'focus' },
  { name: '长沙', count: 175, x: 63.9, y: 71.4, tier: 'focus' },
  { name: '青岛', count: 163, x: 74.3, y: 49.5, tier: 'focus' },
  { name: '济南', count: 158, x: 70.2, y: 48.7, tier: 'focus' },
  { name: '宁波', count: 149, x: 75.7, y: 65.1, tier: 'focus' },
  { name: '沈阳', count: 142, x: 75.9, y: 33.0, tier: 'focus' },
  { name: '佛山', count: 138, x: 62.6, y: 82.5, tier: 'focus' },
  { name: '昆明', count: 132, x: 45.0, y: 82.5, tier: 'focus' },
  { name: '东莞', count: 131, x: 64.1, y: 82.1, tier: 'focus' },
  { name: '合肥', count: 126, x: 69.1, y: 59.9, tier: 'focus' },
  { name: '大连', count: 121, x: 74.7, y: 41.6, tier: 'focus' },
  { name: '福州', count: 119, x: 73.8, y: 75.2, tier: 'focus' },
  { name: '厦门', count: 112, x: 72.3, y: 78.7, tier: 'focus' },
  { name: '南宁', count: 108, x: 56.0, y: 82.9, tier: 'focus' },
];

const featuredCities = ['北京', '上海', '深圳', '广州', '杭州', '成都'];

function featuredLabelSx(city: CityResource) {
  const positions: Record<string, object> = {
    北京: { right: '32.5%', top: '31.5%' },
    上海: { right: '8%', top: '52%' },
    深圳: { right: '17%', bottom: '5%' },
    广州: { right: '28%', bottom: '7.5%' },
    杭州: { right: '11%', top: '64%' },
    成都: { left: '32%', top: '58.5%' },
  };
  return positions[city.name] || {};
}

export default function ChinaLawyerMap() {
  const total = cityResources.reduce((sum, city) => sum + city.count, 0);
  const featured = cityResources.filter((city) => featuredCities.includes(city.name));

  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: 720,
        mx: 'auto',
        mb: { xs: 2.5, sm: 3.5 },
      }}
    >
      <Box
        sx={{
          borderRadius: { xs: '22px', sm: '26px' },
          backgroundColor: '#ffffff',
          border: '1px solid #d7ded3',
          overflow: 'hidden',
          boxShadow:
            'inset 0 0 0 1px rgba(255,255,255,0.75), 0 16px 30px rgba(7,82,159,0.08)',
        }}
      >
        <Box
          sx={{
            px: { xs: 2, sm: 2.5 },
            pt: { xs: 1.8, sm: 2.2 },
            pb: { xs: 1, sm: 1.2 },
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 2,
            textAlign: 'left',
          }}
        >
          <Box>
            <Typography
              sx={{
                color: '#07529f',
                fontSize: { xs: 15, sm: 17 },
                fontWeight: 900,
                lineHeight: 1.2,
                letterSpacing: 0,
              }}
            >
              全国一线及重点城市律师资源
            </Typography>
            <Typography
              sx={{
                color: '#6b6d66',
                fontSize: { xs: 12, sm: 13 },
                fontWeight: 700,
                lineHeight: 1.35,
                mt: 0.45,
                letterSpacing: 0,
              }}
            >
              覆盖 {cityResources.length} 个一线及重点城市，点位按城市坐标展示
            </Typography>
          </Box>

          <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
            <Typography
              sx={{
                color: '#111111',
                fontSize: { xs: 24, sm: 30 },
                fontWeight: 900,
                lineHeight: 1,
                letterSpacing: 0,
              }}
            >
              {total.toLocaleString('zh-CN')}
            </Typography>
            <Typography
              sx={{
                color: '#07529f',
                fontSize: { xs: 12, sm: 13 },
                fontWeight: 900,
                mt: 0.5,
                letterSpacing: 0,
              }}
            >
              位可匹配律师
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            position: 'relative',
            background:
              'linear-gradient(180deg, #f8fbfb 0%, #f2f8f6 58%, #f7f8f5 100%)',
            px: { xs: 1.5, sm: 2 },
            pb: { xs: 1.5, sm: 2 },
          }}
        >
          <Box
            sx={{
              position: 'relative',
              width: '100%',
              maxWidth: { xs: '100%', sm: 620 },
              aspectRatio: '955 / 661',
              mx: 'auto',
            }}
          >
            <Box
              component="img"
              src="/china-map-outline.png"
              alt="中国地图轮廓"
              sx={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                mixBlendMode: 'multiply',
              }}
            />

            {cityResources.map((city) => (
              <Box
                key={city.name}
                aria-label={`${city.name} ${city.count} 位律师`}
                title={`${city.name}：${city.count} 位律师`}
                sx={{
                  position: 'absolute',
                  left: `${city.x}%`,
                  top: `${city.y}%`,
                  width: city.tier === 'core' ? 12 : 8,
                  height: city.tier === 'core' ? 12 : 8,
                  borderRadius: '50%',
                  transform: 'translate(-50%, -50%)',
                  backgroundColor: city.tier === 'core' ? '#ff724d' : '#07529f',
                  border: '2px solid #ffffff',
                  boxShadow:
                    city.tier === 'core'
                      ? '0 0 0 6px rgba(255,114,77,0.18), 0 8px 18px rgba(0,0,0,0.22)'
                      : '0 0 0 4px rgba(7,82,159,0.14), 0 6px 14px rgba(0,0,0,0.16)',
                }}
              />
            ))}

            {featured.map((city) => (
              <Box
                key={`label-${city.name}`}
                sx={{
                  position: 'absolute',
                  display: { xs: 'none', sm: 'block' },
                  minWidth: 78,
                  borderRadius: '10px',
                  backgroundColor: '#ffffff',
                  border: '1px solid rgba(48,48,47,0.1)',
                  boxShadow: '0 10px 20px rgba(31,35,41,0.13)',
                  px: 1,
                  py: 0.7,
                  textAlign: 'left',
                  ...featuredLabelSx(city),
                }}
              >
                <Typography
                  sx={{
                    color: '#07529f',
                    fontSize: 12,
                    fontWeight: 900,
                    lineHeight: 1.1,
                    letterSpacing: 0,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {city.name}
                </Typography>
                <Typography
                  sx={{
                    color: '#111111',
                    fontSize: 14,
                    fontWeight: 900,
                    lineHeight: 1.1,
                    mt: 0.3,
                    letterSpacing: 0,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {city.count} 位
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        <Box
          sx={{
            px: { xs: 1.4, sm: 2 },
            py: { xs: 1.4, sm: 1.8 },
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(3, minmax(0, 1fr))',
              sm: 'repeat(7, minmax(0, 1fr))',
              md: 'repeat(9, minmax(0, 1fr))',
            },
            gap: { xs: 0.7, sm: 0.8 },
            backgroundColor: '#f7f8f5',
            borderTop: '1px solid #d7ded3',
          }}
        >
          {cityResources.map((city, index) => (
            <Box
              key={city.name}
              sx={{
                minWidth: 0,
                display: { xs: index < 9 ? 'block' : 'none', sm: 'block' },
                borderRadius: '10px',
                backgroundColor: city.tier === 'core' ? '#eef6ff' : '#ffffff',
                border:
                  city.tier === 'core'
                    ? '1px solid rgba(7,82,159,0.18)'
                    : '1px solid rgba(48,48,47,0.08)',
                px: { xs: 0.65, sm: 0.75 },
                py: { xs: 0.6, sm: 0.65 },
                textAlign: 'center',
              }}
            >
              <Typography
                sx={{
                  color: city.tier === 'core' ? '#07529f' : '#30302f',
                  fontSize: { xs: 12, sm: 12.5 },
                  fontWeight: 900,
                  lineHeight: 1.1,
                  letterSpacing: 0,
                  whiteSpace: 'nowrap',
                }}
              >
                {city.name}
              </Typography>
              <Typography
                sx={{
                  color: '#111111',
                  fontSize: { xs: 13, sm: 13.5 },
                  fontWeight: 900,
                  lineHeight: 1.1,
                  mt: 0.35,
                  letterSpacing: 0,
                  whiteSpace: 'nowrap',
                }}
              >
                {city.count} 位
              </Typography>
            </Box>
          ))}
          <Box
            aria-label="更多城市资源"
            sx={{
              display: { xs: 'flex', sm: 'none' },
              minHeight: 38,
              gridColumn: '1 / -1',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '10px',
              backgroundColor: '#ffffff',
              border: '1px solid rgba(48,48,47,0.08)',
            }}
          >
            <Typography
              sx={{
                color: '#07529f',
                fontSize: 18,
                fontWeight: 900,
                lineHeight: 1,
                letterSpacing: 0,
              }}
            >
              ...
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
