package test.lattice.modelling.demo.cobalt;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class CobaltCoastTest {
    @Test
    void coastKeepsAWadeableShelfAndReachesDeepSeafloor() {
        float shore = CobaltCoast.shoreZ(0);
        assertTrue(CobaltCoast.height(0, shore + 8) > CobaltCoast.SEA_LEVEL - 1.5f,
                "the near shore should remain a shallow walking shelf");
        assertTrue(CobaltCoast.height(0, shore + 220) <= -31.9f,
                "the far ocean floor should be at least 96 blocks below the waterline");
        assertTrue(CobaltCoast.MIN_X <= -48 && CobaltCoast.MAX_X >= 48);
        assertTrue(CobaltCoast.MIN_Z <= -36 && CobaltCoast.MAX_Z >= shore + 220,
                "collision terrain must cover the authored deep coast");
    }

    @Test
    void waterlineAndSixteenthBlockCollisionShareTheAuthoredHeightfield() {
        for (float x = -48; x <= 48; x += 4) {
            float line = CobaltCoast.waterlineZ(x);
            assertEquals(CobaltCoast.SEA_LEVEL, CobaltCoast.height(x, line), .002f,
                    "waterline mismatch at x=" + x);
        }

        for (float x = -47.5f; x < 48; x += 3.75f) {
            for (float z = -35.5f; z < 224; z += 7.25f) {
                float exact = CobaltCoast.height(x, z);
                float collision = CobaltCoast.collisionHeight(x, z);
                float blockTop = CobaltCoast.topBlockY(x, z) + CobaltCoast.topLayers(x, z) / 16f;
                assertEquals(collision, blockTop, 1e-6f, "block shape top mismatch at " + x + "," + z);
                assertTrue(Math.abs(exact - collision) <= 1f / 32f,
                        "collision quantization exceeds 1/32 block at " + x + "," + z);
            }
        }
    }

}
