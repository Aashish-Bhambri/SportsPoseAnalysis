import cv2
import mediapipe as mp
from flask import Flask, Response
from flask_cors import CORS

# Import the exercise modules
from exercises.simple_squat import SimpleSquat
from exercises.advanced_squat import AdvancedSquat
from exercises.pushup import Pushup

app = Flask(__name__)
CORS(app)

url = 'http://192.168.29.225:8080/video'  # <-- Change this to your phone's IP address (Make sure it ends in /video)

# --- SETUP ---
mp_pose = mp.solutions.pose
pose = mp_pose.Pose(min_detection_confidence=0.5, min_tracking_confidence=0.5)
mp_drawing = mp.solutions.drawing_utils

# --- EXERCISE SELECTION ---
exercise_selection = "advanced_squat"
if exercise_selection == "simple_squat":
    exercise_analyzer = SimpleSquat()
elif exercise_selection == "advanced_squat":
    exercise_analyzer = AdvancedSquat(side="left", angle_up=160, angle_down=90)
elif exercise_selection == "pushup":
    exercise_analyzer = Pushup()
else:
    print(f"Error: Exercise '{exercise_selection}' not recognized.")
    exercise_analyzer = None

def generate_frames():
    if not exercise_analyzer:
        return
        
    cap = cv2.VideoCapture(0)  # Initialize remote webcam
    # cap = cv2.VideoCapture(0)  # Initialize local webcam
    cap.set(3, 1920) # width
    cap.set(4, 1080)  # height

    while cap.isOpened():
        success, frame = cap.read()
        if not success:
            continue

        frame.flags.writeable = False
        frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = pose.process(frame)

        frame.flags.writeable = True
        frame = cv2.cvtColor(frame, cv2.COLOR_RGB2BGR)

        # --- ANALYSIS & FEEDBACK ---
        try:
            landmarks = results.pose_landmarks.landmark
            frame = exercise_analyzer.process_frame(frame, landmarks, mp_pose)
        except Exception:
            cv2.putText(frame, "No person detected", (10, 30),
                cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)

        # --- DRAWING LANDMARKS ---
        if results.pose_landmarks:
            mp_drawing.draw_landmarks(
                frame,
                results.pose_landmarks,
                mp_pose.POSE_CONNECTIONS,
                mp_drawing.DrawingSpec(color=(245, 117, 66), thickness=2, circle_radius=2),
                mp_drawing.DrawingSpec(color=(245, 66, 230), thickness=2, circle_radius=2)
            )

        # --- ENCODE FRAME for Flask stream ---
        ret, buffer = cv2.imencode('.jpg', frame)
        frame_bytes = buffer.tobytes()
        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')

    cap.release()

@app.route('/video_feed')
def video_feed():
    """Video streaming route. Put this in the src attribute of an img tag."""
    return Response(generate_frames(),
                    mimetype='multipart/x-mixed-replace; boundary=frame')

@app.route('/')
def index():
    return "SportsPrototype Computer Vision Server is running!"

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5000, debug=False, threaded=True)