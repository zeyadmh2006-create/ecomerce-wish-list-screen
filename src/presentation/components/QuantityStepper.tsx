import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {Colors} from '../theme/colors';
import {MinusIcon, PlusIcon} from './icons';

interface QuantityStepperProps {
  quantity: number;
  onDecrement: () => void;
  onIncrement: () => void;
  itemLabel?: string;
}

export const QuantityStepper: React.FC<QuantityStepperProps> = ({
  quantity,
  onDecrement,
  onIncrement,
  itemLabel = 'quantity',
}) => (
  <View style={styles.stepper}>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Decrease ${itemLabel}`}
      onPress={onDecrement}
      style={styles.btn}
      hitSlop={6}>
      <MinusIcon size={14} color={Colors.white} />
    </Pressable>
    <Text style={styles.count}>{quantity}</Text>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Increase ${itemLabel}`}
      onPress={onIncrement}
      style={styles.btn}
      hitSlop={6}>
      <PlusIcon size={14} color={Colors.white} />
    </Pressable>
  </View>
);

const styles = StyleSheet.create({
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.main,
    borderRadius: 20,
    paddingHorizontal: 10,
    height: 36,
    gap: 12,
  },
  btn: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 1.4,
    borderColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '600',
    minWidth: 15,
    textAlign: 'center',
  },
});
