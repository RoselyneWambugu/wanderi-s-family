import { Image } from 'expo-image';
import { useRef, useState } from 'react';
import { Animated, type GestureResponderEvent, Modal, PanResponder, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Photo } from '../data/types';
import { Round } from '.';

const MOST = 5;
const clamp = (v: number, limit: number) => Math.min(Math.max(v, -limit), limit);

/** One photo over the whole screen: pinch or use + and - to zoom, drag to look around, double tap to jump in and out. */
export function ZoomViewer({ photo, onClose }: { photo: Photo; onClose: () => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const ratio = photo.width && photo.height ? photo.width / photo.height : 1;
  const w = Math.min(width, height * ratio);
  const h = w / ratio;

  const [scale] = useState(() => new Animated.Value(1));
  const [move] = useState(() => new Animated.ValueXY());
  const now = useRef({ scale: 1, x: 0, y: 0 });
  const from = useRef({ distance: 0, scale: 1, x: 0, y: 0, dx: 0, dy: 0, fingers: 0, pinched: false });
  const lastTap = useRef(0);
  const size = useRef({ w, h, width, height });
  size.current = { w, h, width, height };

  // Never lets the picture be dragged off the screen.
  const show = (s: number, x: number, y: number) => {
    const z = Math.min(Math.max(s, 1), MOST);
    const box = size.current;
    now.current = { scale: z, x: clamp(x, Math.max(0, (box.w * z - box.width) / 2)), y: clamp(y, Math.max(0, (box.h * z - box.height) / 2)) };
    scale.setValue(z);
    move.setValue({ x: now.current.x, y: now.current.y });
  };
  const zoom = (by: number) => show(now.current.scale * by, now.current.x * by, now.current.y * by);

  const spread = (e: GestureResponderEvent) => {
    const [a, b] = e.nativeEvent.touches;
    return Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
  };

  const [pan] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        from.current = { ...now.current, distance: 0, dx: 0, dy: 0, fingers: 1, pinched: false };
      },
      onPanResponderMove: (e, g) => {
        const fingers = e.nativeEvent.touches.length;
        const start = from.current;
        // Start measuring again whenever a finger is added or lifted, so the picture does not jump.
        if (fingers !== start.fingers) {
          from.current = { ...now.current, distance: fingers > 1 ? spread(e) : 0, dx: g.dx, dy: g.dy, fingers, pinched: start.pinched || fingers > 1 };
          return;
        }
        if (fingers > 1) {
          if (!start.distance) return;
          const by = spread(e) / start.distance;
          show(start.scale * by, start.x * by, start.y * by);
        } else {
          show(now.current.scale, start.x + g.dx - start.dx, start.y + g.dy - start.dy);
        }
      },
      onPanResponderRelease: (_, g) => {
        if (from.current.pinched || Math.abs(g.dx) > 8 || Math.abs(g.dy) > 8) return;
        const time = Date.now();
        if (time - lastTap.current < 300) show(now.current.scale > 1 ? 1 : 2.5, 0, 0);
        lastTap.current = time - lastTap.current < 300 ? 0 : time;
      },
    }),
  );

  return (
    <Modal visible animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View style={{ flex: 1, backgroundColor: '#000', overflow: 'hidden' }}>
        <View {...pan.panHandlers} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View pointerEvents="none" style={{ width: w, height: h, transform: [{ translateX: move.x }, { translateY: move.y }, { scale }] }}>
            <Image source={photo.uri} style={{ width: w, height: h }} contentFit="contain" allowDownscaling={false} />
          </Animated.View>
        </View>
        <View style={{ position: 'absolute', top: insets.top + 12, right: 16 }}>
          <Round icon="close" label="Close photo" onPress={onClose} />
        </View>
        <View style={{ position: 'absolute', bottom: insets.bottom + 20, alignSelf: 'center', flexDirection: 'row', gap: 24 }}>
          <Round icon="remove" label="Zoom out" onPress={() => zoom(1 / 1.5)} />
          <Round icon="add" label="Zoom in" onPress={() => zoom(1.5)} />
        </View>
      </View>
    </Modal>
  );
}
